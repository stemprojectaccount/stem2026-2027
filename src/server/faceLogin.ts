// "Đăng nhập bằng khuôn mặt" on any device:
// - Face-shape numbers live in Firestore `faceLogins/{uid}` (used for matching + liveness).
// - Optional cropped face photo (<=256x256 JPEG, EXIF-stripped) is encrypted with AES-256-GCM
//   using server-only env var FACE_PHOTO_KEY and stored in Firebase Storage `faces/{uid}/face.enc`.
// - Storage rules block ALL client access to `faces/**`; only this server (Admin SDK) reads/writes/deletes it.
// - Credentials: FIREBASE_SERVICE_ACCOUNT env var, firebase-admin-key.json, or Cloud Run default account.
import fs from "fs";
import path from "path";
import type { Express, Request, Response } from "express";
import cfg from "../../firebase-applet-config.json";
import { allow } from "./rateLimit";
import {
  FACE_PHOTO_KEY_VERSION,
  FACE_PHOTO_MAX_DIM,
  decryptFacePhoto,
  encryptFacePhoto,
  parseFacePhotoKey,
  sha256Hex,
  stripJpegExifAndValidate,
} from "./facePhotoCrypto";
import {
  isFaceLockedOut,
  normalizeLockoutState,
  recordFaceFailure,
  remainingLockoutMs,
  resetFaceLockout,
  type FaceLockoutState,
} from "../lib/faceLockout";

type StorageBucket = ReturnType<import("firebase-admin/storage").Storage["bucket"]>;
type Admin = {
  auth: import("firebase-admin/auth").Auth;
  db: import("firebase-admin/firestore").Firestore;
  bucket: StorageBucket;
};
type Entry = {
  uid: string;
  name: string;
  template: number[];
  thr: number;
  enabled?: boolean;
};

const DIM = 60; // 30 landmark points × (x, y), see src/lib/faceUnlock.ts
const COL = "faceLogins";
const CONSENT_COL = "faceConsents";
const FAMILIES_COL = "families";
const ROLES_COL = "accountRoles";
const MAX_PHOTO_BASE64_LEN = 220_000;
const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const VALID_FAMILY_ID_RE = /^[a-zA-Z0-9_-]{24,64}$/;

const KEY_FILE = "firebase-admin-key.json";
/** The key JSON from the env var, else from KEY_FILE in the working dir or next to dist/. Never logged. */
function keyJson(): string | undefined {
  if (process.env.FIREBASE_SERVICE_ACCOUNT?.trim()) return process.env.FIREBASE_SERVICE_ACCOUNT;
  const dirs = [process.cwd(), process.argv[1] ? path.resolve(path.dirname(process.argv[1]), "..") : ""];
  for (const d of dirs) {
    const f = d && path.join(d, KEY_FILE);
    if (f && fs.existsSync(f)) {
      const txt = fs.readFileSync(f, "utf8").trim();
      if (txt) return txt;
    }
  }
  return undefined;
}

let adminP: Promise<Admin | null> | null = null;
function getAdmin() {
  return (adminP ??= (async () => {
    const raw = keyJson();
    if (!raw && !process.env.K_SERVICE) return null; // K_SERVICE: set by Cloud Run
    const { initializeApp, getApps, cert, applicationDefault } = await import("firebase-admin/app");
    const { getAuth } = await import("firebase-admin/auth");
    const { getFirestore } = await import("firebase-admin/firestore");
    const { getStorage } = await import("firebase-admin/storage");
    let parsed: object | undefined;
    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw new Error("the key is not valid JSON"); // never echo the parser message: it quotes the key
      }
    }
    const existingApp = getApps().find((a) => a.name === "face-login");
    const app =
      existingApp ||
      initializeApp(
        {
          credential: parsed ? cert(parsed) : applicationDefault(),
          projectId: cfg.projectId,
          storageBucket: cfg.storageBucket,
        },
        "face-login",
      );
    return {
      auth: getAuth(app),
      db: getFirestore(app, cfg.firestoreDatabaseId),
      bucket: getStorage(app).bucket(cfg.storageBucket),
    };
  })().catch((e) => {
    console.error("[face-login] admin init failed:", e?.message);
    return null;
  }));
}

const isVec = (v: unknown): v is number[] =>
  Array.isArray(v) && v.length === DIM && v.every((x) => typeof x === "number" && Number.isFinite(x) && Math.abs(x) < 10);
const dist = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length);
const clientIp = (req: Request) => String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim() || "unknown";

function extractIdToken(req: Request): string {
  const authHeader = String(req.headers.authorization || "");
  if (/^Bearer\s+/i.test(authHeader)) {
    return authHeader.replace(/^Bearer\s+/i, "").trim();
  }
  const fromBody = req.body && typeof req.body.idToken === "string" ? req.body.idToken.trim() : "";
  return fromBody;
}

function setNoStoreHeaders(res: Response) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  res.setHeader("X-Content-Type-Options", "nosniff");
}

function facePhotoStoragePath(uid: string): string {
  if (!VALID_ID_RE.test(uid)) throw new Error("Invalid uid");
  return `faces/${uid}/face.enc`;
}

// all templates, re-read at most once a minute (a school has at most a few thousand)
let cache: { at: number; list: Entry[] } | null = null;
async function entries(db: Admin["db"]) {
  if (cache && Date.now() - cache.at < 60_000) return cache.list;
  const snap = await db.collection(COL).get();
  const list = snap.docs
    .map((d) => ({ uid: d.id, ...(d.data() as Omit<Entry, "uid">) }))
    .filter((e) => e.enabled !== false && isVec(e.template));
  cache = { at: Date.now(), list };
  return list;
}

// Per-IP 5-failure -> 15-minute lockout table for /api/face/login
const loginLockouts = new Map<string, FaceLockoutState>();
function getIpLockout(ip: string, now = Date.now()): FaceLockoutState {
  const cur = normalizeLockoutState(loginLockouts.get(ip), now);
  if (cur.failures === 0 && cur.lockedUntil === 0) loginLockouts.delete(ip);
  else loginLockouts.set(ip, cur);
  if (loginLockouts.size > 5000) loginLockouts.clear();
  return cur;
}

async function deleteFacePhotoFromStorage(bucket: StorageBucket, uid: string): Promise<void> {
  try {
    await bucket.file(facePhotoStoragePath(uid)).delete({ ignoreNotFound: true });
  } catch (e: any) {
    const code = Number(e?.code);
    if (code !== 404) {
      console.warn("[face-login] storage delete warning:", e?.code || e?.name || "error");
    }
  }
}

/** Best match, only when it is under its threshold and clearly closer than anyone else. */
export function pickMatch(list: Entry[], probe: number[]): Entry | null {
  const ranked = list.map((e) => ({ e, d: dist(e.template, probe) })).sort((a, b) => a.d - b.d);
  const [best, next] = ranked;
  if (!best || best.d >= Math.min(best.e.thr, 0.05) * 0.85) return null;
  if (next && next.d < best.d * 1.3) return null; // two students look alike to us: refuse rather than guess
  return best.e;
}

export function registerFaceLoginRoutes(app: Express) {
  const unavailable = { success: false, error: "not-configured" };

  // which parts work with the credentials this server has: booleans and Google's short error codes only
  type Status = {
    key: boolean;
    configured: boolean;
    db: boolean;
    sign: boolean;
    photoKey: boolean;
    storage: boolean;
    dbErr?: string;
    dbMsg?: string;
    signErr?: string;
  };
  let status: Promise<Status> | null = null;
  app.get("/api/face/status", async (req, res) => {
    if (!allow(`face-status:${clientIp(req)}`, 10)) return res.status(429).json({ success: false, error: "slow-down" });
    const hasPhotoKey = !!parseFacePhotoKey(process.env.FACE_PHOTO_KEY);
    status ??= (async () => {
      const key = !!keyJson();
      const admin = await getAdmin();
      if (!admin) return { key, configured: false, db: false, sign: false, photoKey: hasPhotoKey, storage: false };
      const code = (e: any) => String(e?.code ?? e?.errorInfo?.code ?? e?.name ?? "error").slice(0, 60);
      let dbMsg = "";
      const db = await admin.db.collection(COL).limit(1).get().then(() => "", (e) => {
        dbMsg = String(e?.details || e?.message || "").slice(0, 160); // Google's own text, no credentials in it
        return code(e);
      });
      const sign = await admin.auth.createCustomToken("status-check").then(() => "", code);
      const storageOk = await admin.bucket
        .exists()
        .then(([ex]) => !!ex)
        .catch(() => false);
      return {
        key,
        configured: true,
        db: !db,
        sign: !sign,
        photoKey: hasPhotoKey,
        storage: storageOk,
        ...(db && { dbErr: db, dbMsg }),
        ...(sign && { signErr: sign }),
      };
    })();
    const r = await status;
    r.photoKey = hasPhotoKey;
    if (!r.db || !r.sign || !r.storage) status = null; // check again next time
    setNoStoreHeaders(res);
    res.json(r);
  });

  // Safe owner-only status summary (never exposes photoPath, photoSha256, template, or raw photo bytes)
  app.get("/api/face/me", async (req, res) => {
    setNoStoreHeaders(res);
    if (!allow(`face-me:${clientIp(req)}`, 20)) return res.status(429).json({ success: false, error: "slow-down" });
    const admin = await getAdmin();
    if (!admin) return res.status(503).json(unavailable);
    const idToken = extractIdToken(req);
    if (!idToken) return res.status(401).json({ success: false, error: "bad-token" });
    let uid: string;
    try {
      uid = (await admin.auth.verifyIdToken(idToken)).uid;
    } catch {
      return res.status(401).json({ success: false, error: "bad-token" });
    }
    try {
      const snap = await admin.db.collection(COL).doc(uid).get();
      if (!snap.exists) {
        return res.json({
          success: true,
          enabled: false,
          hasPhoto: false,
          consentAt: null,
          consentVersion: null,
          createdAt: null,
          updatedAt: null,
        });
      }
      const d = snap.data() || {};
      res.json({
        success: true,
        enabled: d.enabled !== false && isVec(d.template),
        hasPhoto: typeof d.photoPath === "string" && d.photoPath === facePhotoStoragePath(uid),
        consentAt: typeof d.consentAt === "number" ? d.consentAt : null,
        consentVersion: typeof d.consentVersion === "number" ? d.consentVersion : null,
        createdAt: typeof d.createdAt === "number" ? d.createdAt : null,
        updatedAt: typeof d.updatedAt === "number" ? d.updatedAt : null,
      });
    } catch (e: any) {
      console.error("[face-login] me:", e?.code || e?.name);
      res.status(503).json(unavailable);
    }
  });

  // turn on / refresh (body: idToken, template, thr, name, consentAt?, consentVersion?) or off (body: idToken, off: true)
  app.post("/api/face/enroll", async (req, res) => {
    setNoStoreHeaders(res);
    const admin = await getAdmin();
    if (!admin) return res.status(503).json(unavailable);
    if (!allow(`face-enroll:${clientIp(req)}`, 10)) return res.status(429).json({ success: false, error: "slow-down" });
    const { template, thr, name, off, consentAt, consentVersion } = req.body || {};
    const idToken = extractIdToken(req);
    let uid: string;
    try {
      uid = (await admin.auth.verifyIdToken(idToken)).uid;
    } catch {
      return res.status(401).json({ success: false, error: "bad-token" });
    }
    if (!off && (!isVec(template) || typeof thr !== "number" || !(thr > 0 && thr <= 0.06))) {
      return res.status(400).json({ success: false, error: "bad-data" });
    }
    const ref = admin.db.collection(COL).doc(uid);
    try {
      if (off) {
        await deleteFacePhotoFromStorage(admin.bucket, uid);
        await ref.delete();
      } else {
        const now = Date.now();
        const prev = await ref.get();
        const prevData = prev.exists ? prev.data() || {} : {};
        const validConsentAt = typeof consentAt === "number" && Number.isFinite(consentAt) && consentAt > 0 ? consentAt : prevData.consentAt || now;
        const validConsentVersion = consentVersion === 1 ? 1 : prevData.consentVersion || 1;
        await ref.set(
          {
            enabled: true,
            template,
            thr,
            name: String(name || "bạn").slice(0, 40),
            consentAt: validConsentAt,
            consentBy: uid,
            consentVersion: validConsentVersion,
            createdAt: typeof prevData.createdAt === "number" ? prevData.createdAt : now,
            updatedAt: now,
          },
          { merge: true },
        );
      }
    } catch (e: any) {
      console.error("[face-login] enroll:", e?.code || e?.name);
      return res.status(503).json(unavailable);
    }
    cache = null;
    res.json({ success: true });
  });

  // Upload 1 cropped <=256x256 JPEG, strip EXIF, encrypt with AES-256-GCM (FACE_PHOTO_KEY), store in faces/{uid}/face.enc
  app.post("/api/face/photo", async (req, res) => {
    setNoStoreHeaders(res);
    if (!allow(`face-photo-up:${clientIp(req)}`, 10)) return res.status(429).json({ success: false, error: "slow-down" });

    const photoKey = parseFacePhotoKey(process.env.FACE_PHOTO_KEY);
    if (!photoKey) {
      return res.status(503).json({ success: false, error: "photo-key-missing" });
    }

    const admin = await getAdmin();
    if (!admin) return res.status(503).json(unavailable);

    const idToken = extractIdToken(req);
    if (!idToken) return res.status(401).json({ success: false, error: "bad-token" });
    let uid: string;
    try {
      uid = (await admin.auth.verifyIdToken(idToken)).uid;
    } catch {
      return res.status(401).json({ success: false, error: "bad-token" });
    }

    const { photoBase64, consentVersion, consentAt } = req.body || {};
    if (consentVersion !== 1) {
      return res.status(400).json({ success: false, error: "consent-required" });
    }
    if (typeof photoBase64 !== "string" || !photoBase64 || photoBase64.length > MAX_PHOTO_BASE64_LEN) {
      return res.status(400).json({ success: false, error: "bad-photo" });
    }

    const rawB64 = photoBase64.replace(/^data:image\/jpe?g;base64,/i, "").trim();
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(rawB64)) {
      return res.status(400).json({ success: false, error: "bad-photo" });
    }

    let cleanJpeg: Buffer;
    try {
      const rawBuf = Buffer.from(rawB64, "base64");
      const validated = stripJpegExifAndValidate(rawBuf, FACE_PHOTO_MAX_DIM);
      cleanJpeg = validated.cleanBuffer;
    } catch {
      return res.status(400).json({ success: false, error: "bad-photo" });
    }

    try {
      const { encrypted, sha256, keyVersion } = encryptFacePhoto(cleanJpeg, photoKey, uid, FACE_PHOTO_KEY_VERSION);
      const storagePath = facePhotoStoragePath(uid);
      await admin.bucket.file(storagePath).save(encrypted, {
        resumable: false,
        contentType: "application/octet-stream",
        metadata: {
          cacheControl: "no-store",
          metadata: { keyVersion: String(keyVersion) },
        },
      });

      const now = Date.now();
      const ref = admin.db.collection(COL).doc(uid);
      const prev = await ref.get();
      const prevData = prev.exists ? prev.data() || {} : {};
      const validConsentAt = typeof consentAt === "number" && Number.isFinite(consentAt) && consentAt > 0 ? consentAt : prevData.consentAt || now;
      const createdAt = typeof prevData.createdAt === "number" ? prevData.createdAt : now;

      await ref.set(
        {
          photoPath: storagePath,
          photoSha256: sha256,
          keyVersion,
          createdAt,
          consentAt: validConsentAt,
          consentBy: uid,
          consentVersion: 1,
          updatedAt: now,
        },
        { merge: true },
      );

      res.json({ success: true, hasPhoto: true, createdAt });
    } catch (e: any) {
      console.error("[face-login] photo upload failed:", e?.code || e?.name || "error");
      res.status(503).json({ success: false, error: "storage-unavailable" });
    }
  });

  // Owner-only one-time decrypted photo view for "Xem và xoá dữ liệu khuôn mặt của tôi"
  app.get("/api/face/photo", async (req, res) => {
    setNoStoreHeaders(res);
    if (!allow(`face-photo-get:${clientIp(req)}`, 10)) return res.status(429).json({ success: false, error: "slow-down" });

    const photoKey = parseFacePhotoKey(process.env.FACE_PHOTO_KEY);
    if (!photoKey) {
      return res.status(503).json({ success: false, error: "photo-key-missing" });
    }

    const admin = await getAdmin();
    if (!admin) return res.status(503).json(unavailable);

    const idToken = extractIdToken(req);
    if (!idToken) return res.status(401).json({ success: false, error: "bad-token" });
    let uid: string;
    try {
      uid = (await admin.auth.verifyIdToken(idToken)).uid;
    } catch {
      return res.status(401).json({ success: false, error: "bad-token" });
    }

    try {
      const expectedPath = facePhotoStoragePath(uid);
      const snap = await admin.db.collection(COL).doc(uid).get();
      const data = snap.exists ? snap.data() || {} : null;
      if (!data || data.photoPath !== expectedPath) {
        return res.status(404).json({ success: false, error: "no-photo" });
      }

      const [encBuf] = await admin.bucket.file(expectedPath).download();
      if (typeof data.photoSha256 === "string" && data.photoSha256 && sha256Hex(encBuf) !== data.photoSha256) {
        console.error("[face-login] photo integrity mismatch for uid");
        return res.status(500).json({ success: false, error: "integrity-failed" });
      }

      const plainJpeg = decryptFacePhoto(encBuf, photoKey, uid);
      res.setHeader("Content-Type", "image/jpeg");
      res.setHeader("Content-Length", String(plainJpeg.length));
      res.status(200).send(plainJpeg);
    } catch (e: any) {
      if (Number(e?.code) === 404) {
        return res.status(404).json({ success: false, error: "no-photo" });
      }
      console.error("[face-login] photo read failed:", e?.code || e?.name || "error");
      res.status(503).json({ success: false, error: "photo-read-failed" });
    }
  });

  // Delete face photo in Storage + faceLogins/{uid} (owner self-delete OR linked parent delete)
  app.post("/api/face/delete", async (req, res) => {
    setNoStoreHeaders(res);
    if (!allow(`face-delete:${clientIp(req)}`, 10)) return res.status(429).json({ success: false, error: "slow-down" });

    const admin = await getAdmin();
    if (!admin) return res.status(503).json(unavailable);

    const idToken = extractIdToken(req);
    if (!idToken) return res.status(401).json({ success: false, error: "bad-token" });
    let callerUid: string;
    let callerName = "Phụ huynh";
    try {
      const decoded = await admin.auth.verifyIdToken(idToken);
      callerUid = decoded.uid;
      if (typeof decoded.name === "string" && decoded.name.trim()) callerName = decoded.name.trim().slice(0, 60);
    } catch {
      return res.status(401).json({ success: false, error: "bad-token" });
    }

    const { familyId, includeAccountCleanup } = req.body || {};
    let targetUid = callerUid;
    let verifiedFamilyId: string | null = null;

    if (familyId !== undefined && familyId !== null && familyId !== "") {
      if (typeof familyId !== "string" || !VALID_FAMILY_ID_RE.test(familyId)) {
        return res.status(400).json({ success: false, error: "bad-family-id" });
      }
      try {
        const famSnap = await admin.db.collection(FAMILIES_COL).doc(familyId).get();
        if (!famSnap.exists) return res.status(404).json({ success: false, error: "family-not-found" });
        const famData = famSnap.data() || {};
        const parentUids = Array.isArray(famData.parentUids) ? famData.parentUids : [];
        if (!parentUids.includes(callerUid)) {
          return res.status(403).json({ success: false, error: "not-authorized" });
        }
        verifiedFamilyId = familyId;
        if (typeof famData.studentUid === "string" && VALID_ID_RE.test(famData.studentUid)) {
          targetUid = famData.studentUid;
        } else {
          // Fallback for families linked before studentUid was stored on families/{familyId}
          const roleSnap = await admin.db
            .collection(ROLES_COL)
            .where("familyId", "==", familyId)
            .where("role", "==", "student")
            .limit(1)
            .get();
          if (!roleSnap.empty) {
            targetUid = roleSnap.docs[0].id;
          } else {
            targetUid = "";
          }
        }
      } catch (e: any) {
        console.error("[face-login] parent delete lookup failed:", e?.code || e?.name);
        return res.status(503).json(unavailable);
      }
    }

    try {
      const now = Date.now();
      if (targetUid && VALID_ID_RE.test(targetUid)) {
        await deleteFacePhotoFromStorage(admin.bucket, targetUid);
        await admin.db.collection(COL).doc(targetUid).delete();
        if (includeAccountCleanup === true && targetUid === callerUid) {
          await admin.db.collection(CONSENT_COL).doc(targetUid).delete().catch(() => {});
        }
      }
      if (verifiedFamilyId) {
        await admin.db
          .collection(FAMILIES_COL)
          .doc(verifiedFamilyId)
          .set(
            {
              faceLogin: {
                enabled: false,
                hasPhoto: false,
                updatedAt: now,
                disabledByParentAt: now,
                disabledByParentName: callerName,
              },
              updatedAt: now,
            },
            { merge: true },
          );
      }
      cache = null;
      res.json({ success: true, deleted: true });
    } catch (e: any) {
      console.error("[face-login] delete failed:", e?.code || e?.name);
      res.status(503).json(unavailable);
    }
  });

  // body: frames (several face vectors from the login camera) -> custom token for the matching student
  app.post("/api/face/login", async (req, res) => {
    setNoStoreHeaders(res);
    const admin = await getAdmin();
    if (!admin) return res.status(503).json(unavailable);
    const ip = clientIp(req);
    if (!allow(`face-login:${ip}`, 10) || !allow("face-login:all", 120)) {
      return res.status(429).json({ success: false, error: "slow-down" });
    }

    const now = Date.now();
    const lockState = getIpLockout(ip, now);
    if (isFaceLockedOut(lockState, now)) {
      const retryAfterSec = Math.ceil(remainingLockoutMs(lockState, now) / 1000);
      return res.status(423).json({
        success: false,
        error: "locked",
        lockedUntil: lockState.lockedUntil,
        retryAfterSec,
        attemptsRemaining: 0,
      });
    }

    const frames: unknown[] = Array.isArray(req.body?.frames) ? req.body.frames.slice(0, 40) : [];
    const good = frames.filter(isVec);
    if (good.length < 8) return res.status(400).json({ success: false, error: "bad-data" });
    const probe = good[0].map((_, i) => good.reduce((s, f) => s + f[i], 0) / good.length);
    try {
      const hit = pickMatch(await entries(admin.db), probe);
      if (!hit) {
        const fail = recordFaceFailure(lockState, Date.now());
        loginLockouts.set(ip, fail.next);
        if (fail.locked) {
          return res.status(423).json({
            success: false,
            error: "locked",
            lockedUntil: fail.next.lockedUntil,
            retryAfterSec: fail.retryAfterSec,
            attemptsRemaining: 0,
          });
        }
        return res.json({
          success: false,
          error: "no-match",
          attemptsRemaining: fail.attemptsRemaining,
        });
      }
      loginLockouts.set(ip, resetFaceLockout());
      res.json({ success: true, name: hit.name, token: await admin.auth.createCustomToken(hit.uid, { via: "face" }) });
    } catch (e: any) {
      console.error("[face-login] login:", e?.code || e?.name);
      res.status(503).json(unavailable);
    }
  });
}
