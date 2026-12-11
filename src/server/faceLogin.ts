// "Đăng nhập bằng khuôn mặt" on any device: a student who opted in keeps their face-shape numbers
// (never a photo) in Firestore `faceLogins/{uid}`. The login screen sends the numbers it sees, the server
// finds the one clearly matching student and hands back a Firebase custom token.
// Credentials: the env var FIREBASE_SERVICE_ACCOUNT, or the file firebase-admin-key.json at the project root
// (service-account JSON, a secret: created by hand in the hosting project, never exported, committed or served),
// or, on Google Cloud Run (AI Studio's hosting), the server's own built-in account.
// Without either every route answers 503. GET /api/face/status says which parts work (no details).
// shortcut: face-shape matching can confuse look-alikes and the liveness check runs on the device;
// upgrade to a real face-embedding model + server-side liveness before using it for anything sensitive.
import fs from "fs";
import path from "path";
import type { Express, Request } from "express";
import cfg from "../../firebase-applet-config.json";
import { allow } from "./rateLimit";

type Admin = { auth: import("firebase-admin/auth").Auth; db: import("firebase-admin/firestore").Firestore };
type Entry = { uid: string; name: string; template: number[]; thr: number };

const DIM = 60; // 30 landmark points × (x, y), see src/lib/faceUnlock.ts
const COL = "faceLogins";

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
    const { initializeApp, cert, applicationDefault } = await import("firebase-admin/app");
    const { getAuth } = await import("firebase-admin/auth");
    const { getFirestore } = await import("firebase-admin/firestore");
    let parsed: object | undefined;
    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch {
        throw new Error("the key is not valid JSON"); // never echo the parser message: it quotes the key
      }
    }
    const credential = parsed ? cert(parsed) : applicationDefault();
    const app = initializeApp({ credential, projectId: cfg.projectId }, "face-login");
    return { auth: getAuth(app), db: getFirestore(app, cfg.firestoreDatabaseId) };
  })().catch((e) => {
    console.error("[face-login] admin init failed:", e?.message);
    return null;
  }));
}

const isVec = (v: unknown): v is number[] => Array.isArray(v) && v.length === DIM && v.every((x) => typeof x === "number" && Number.isFinite(x) && Math.abs(x) < 10);
const dist = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length);
const clientIp = (req: Request) => String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();

// all templates, re-read at most once a minute (a school has at most a few thousand)
let cache: { at: number; list: Entry[] } | null = null;
async function entries(db: Admin["db"]) {
  if (cache && Date.now() - cache.at < 60_000) return cache.list;
  const snap = await db.collection(COL).get();
  const list = snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<Entry, "uid">) })).filter((e) => isVec(e.template));
  cache = { at: Date.now(), list };
  return list;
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
  type Status = { key: boolean; configured: boolean; db: boolean; sign: boolean; dbErr?: string; dbMsg?: string; signErr?: string };
  let status: Promise<Status> | null = null;
  app.get("/api/face/status", async (req, res) => {
    if (!allow(`face-status:${clientIp(req)}`, 10)) return res.status(429).json({ success: false, error: "slow-down" });
    status ??= (async () => {
      const key = !!keyJson();
      const admin = await getAdmin();
      if (!admin) return { key, configured: false, db: false, sign: false };
      const code = (e: any) => String(e?.code ?? e?.errorInfo?.code ?? e?.name ?? "error").slice(0, 60);
      let dbMsg = "";
      const db = await admin.db.collection(COL).limit(1).get().then(() => "", (e) => {
        dbMsg = String(e?.details || e?.message || "").slice(0, 160); // Google's own text, no credentials in it
        return code(e);
      });
      const sign = await admin.auth.createCustomToken("status-check").then(() => "", code);
      return { key, configured: true, db: !db, sign: !sign, ...(db && { dbErr: db, dbMsg }), ...(sign && { signErr: sign }) };
    })();
    const r = await status;
    if (!r.db || !r.sign) status = null; // check again next time
    res.json(r);
  });

  // turn on / refresh (body: idToken, template, thr, name) or off (body: idToken, off: true)
  app.post("/api/face/enroll", async (req, res) => {
    const admin = await getAdmin();
    if (!admin) return res.status(503).json(unavailable);
    if (!allow(`face-enroll:${clientIp(req)}`, 10)) return res.status(429).json({ success: false, error: "slow-down" });
    const { idToken, template, thr, name, off } = req.body || {};
    let uid: string;
    try {
      uid = (await admin.auth.verifyIdToken(String(idToken || ""))).uid;
    } catch {
      return res.status(401).json({ success: false, error: "bad-token" });
    }
    if (!off && (!isVec(template) || typeof thr !== "number" || !(thr > 0 && thr <= 0.06))) return res.status(400).json({ success: false, error: "bad-data" });
    const ref = admin.db.collection(COL).doc(uid);
    try {
      if (off) await ref.delete();
      else await ref.set({ template, thr, name: String(name || "bạn").slice(0, 40), updatedAt: Date.now() });
    } catch (e: any) {
      console.error("[face-login] enroll:", e?.code);
      return res.status(503).json(unavailable);
    }
    cache = null;
    res.json({ success: true });
  });

  // body: frames (several face vectors from the login camera) -> custom token for the matching student
  app.post("/api/face/login", async (req, res) => {
    const admin = await getAdmin();
    if (!admin) return res.status(503).json(unavailable);
    if (!allow(`face-login:${clientIp(req)}`, 6) || !allow("face-login:all", 120)) return res.status(429).json({ success: false, error: "slow-down" });
    const frames: unknown[] = Array.isArray(req.body?.frames) ? req.body.frames.slice(0, 40) : [];
    const good = frames.filter(isVec);
    if (good.length < 8) return res.status(400).json({ success: false, error: "bad-data" });
    const probe = good[0].map((_, i) => good.reduce((s, f) => s + f[i], 0) / good.length);
    try {
      const hit = pickMatch(await entries(admin.db), probe);
      if (!hit) return res.json({ success: false, error: "no-match" });
      res.json({ success: true, name: hit.name, token: await admin.auth.createCustomToken(hit.uid, { via: "face" }) });
    } catch (e: any) {
      console.error("[face-login] login:", e?.code);
      res.status(503).json(unavailable);
    }
  });
}
