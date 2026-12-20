// "Mở khoá / Đăng nhập bằng khuôn mặt":
// - Face-shape numbers (MediaPipe FaceLandmarker) + liveness check (blink) handle matching.
// - With explicit student consent (Nghị định 13/2023/NĐ-CP), 1 tightly cropped <=256x256 JPEG (EXIF-stripped)
//   is sent to POST /api/face/photo where the server encrypts it with AES-256-GCM (FACE_PHOTO_KEY)
//   and stores it in Firebase Storage faces/{uid}/face.enc. No raw photo is ever stored in localStorage/IndexedDB.
import type { FaceLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";
import { deleteUser, type User } from "firebase/auth";
import { deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { apiUrl } from "./apiBase";
import {
  adoptFamilyFromAccount,
  fetchAccountRole,
  getFamilyId,
  pushFamilyAlert,
  updateFamilyFaceStatus,
} from "./familyLink";
import {
  INITIAL_LOCKOUT_STATE,
  isFaceLockedOut,
  normalizeLockoutState,
  recordFaceFailure,
  remainingLockoutMs,
  resetFaceLockout,
  type FaceLockoutState,
} from "./faceLockout";

const KEY = "smartstudy_face_unlock";
const LOCK_KEY = "smartstudy_face_locked";
export const CLOUD_FACE_KEY = "smartstudy_face_cloud";
const CONSENT_CACHE_PREFIX = "smartstudy_face_consent_v1:";
const LOCKOUT_CACHE_KEY = "smartstudy_face_lockout_v1";
export const FACE_STATE_EVENT = "smartstudy-face-changed";
export const FACE_CONSENT_VERSION = 1;

export interface FaceProfile {
  uid: string;
  name: string;
  template: number[];
  thr: number;
  enrolledAt?: number;
}

export type FaceConsentStatus = "accepted" | "declined" | "deleted";

export interface FaceConsentRecord {
  status: FaceConsentStatus;
  consentAt: number;
  consentBy: string;
  consentVersion: number;
  updatedAt: number;
}

export interface MyFaceCloudStatus {
  ok: boolean;
  status: number;
  enabled: boolean;
  hasPhoto: boolean;
  consentAt: number | null;
  consentVersion: number | null;
  createdAt: number | null;
}

const read = <T,>(k: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(k) || "null");
  } catch {
    return null;
  }
};
const write = (k: string, v: unknown) => {
  try {
    if (v == null) localStorage.removeItem(k);
    else localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

export const getFaceProfile = (uid?: string | null): FaceProfile | null => {
  const p = read<FaceProfile>(KEY);
  return p && (!uid || p.uid === uid) ? p : null;
};
export const saveFaceProfile = (p: FaceProfile | null) => {
  write(KEY, p);
  if (typeof window !== "undefined") window.dispatchEvent(new Event(FACE_STATE_EVENT));
};
/** uid whose session is locked behind the face check, or null. */
export const getFaceLock = (): string | null => read<string>(LOCK_KEY);
export const setFaceLock = (uid: string | null) => write(LOCK_KEY, uid);

export const isCloudFaceEnabled = (uid?: string | null): boolean => {
  if (!uid) return false;
  try {
    return localStorage.getItem(CLOUD_FACE_KEY) === uid;
  } catch {
    return false;
  }
};

export const setCloudFaceEnabled = (uid: string | null) => {
  try {
    if (uid) localStorage.setItem(CLOUD_FACE_KEY, uid);
    else localStorage.removeItem(CLOUD_FACE_KEY);
  } catch {}
  if (typeof window !== "undefined") window.dispatchEvent(new Event(FACE_STATE_EVENT));
};

export function clearLocalFaceData() {
  write(KEY, null);
  write(LOCK_KEY, null);
  try {
    localStorage.removeItem(CLOUD_FACE_KEY);
  } catch {}
  if (typeof window !== "undefined") window.dispatchEvent(new Event(FACE_STATE_EVENT));
}

// ---------- Local 5-failure / 15-minute lockout persistence ----------
export function getLocalFaceLockout(now = Date.now()): FaceLockoutState {
  const raw = read<FaceLockoutState>(LOCKOUT_CACHE_KEY);
  const norm = normalizeLockoutState(raw, now);
  if (raw && norm.failures === 0 && norm.lockedUntil === 0) write(LOCKOUT_CACHE_KEY, null);
  return norm;
}

export function isLocalFaceLocked(now = Date.now()): boolean {
  return isFaceLockedOut(getLocalFaceLockout(now), now);
}

export function getLocalFaceLockoutRemainingMs(now = Date.now()): number {
  return remainingLockoutMs(getLocalFaceLockout(now), now);
}

export function recordLocalFaceFailure(now = Date.now()) {
  const res = recordFaceFailure(getLocalFaceLockout(now), now);
  write(LOCKOUT_CACHE_KEY, res.next);
  return res;
}

export function applyServerFaceLockout(lockedUntil: number) {
  if (typeof lockedUntil === "number" && lockedUntil > Date.now()) {
    write(LOCKOUT_CACHE_KEY, { failures: 5, lockedUntil });
  }
}

export function clearLocalFaceLockout() {
  write(LOCKOUT_CACHE_KEY, INITIAL_LOCKOUT_STATE.failures ? INITIAL_LOCKOUT_STATE : null);
  resetFaceLockout();
}

// ---------- Camera availability probe (does NOT request permission or open camera) ----------
export async function hasCameraDevice(): Promise<boolean> {
  try {
    if (typeof navigator === "undefined" || !navigator.mediaDevices || typeof navigator.mediaDevices.enumerateDevices !== "function") {
      return false;
    }
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.some((d) => d.kind === "videoinput");
  } catch {
    return false;
  }
}

// ---------- Student consent persistence (Firestore `faceConsents/{uid}` + offline cache) ----------
export async function readFaceConsent(uid: string): Promise<FaceConsentRecord | null> {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, "faceConsents", uid));
    if (snap.exists()) {
      const rec = snap.data() as FaceConsentRecord;
      write(`${CONSENT_CACHE_PREFIX}${uid}`, rec);
      return rec;
    }
    // Back-compat: if user already has faceLogins/{uid} from an earlier version, treat as already answered
    const loginSnap = await getDoc(doc(db, "faceLogins", uid)).catch(() => null);
    if (loginSnap?.exists()) {
      const d = loginSnap.data() as { consentAt?: number; createdAt?: number; updatedAt?: number; consentVersion?: number };
      const rec: FaceConsentRecord = {
        status: "accepted",
        consentAt: d.consentAt || d.createdAt || d.updatedAt || Date.now(),
        consentBy: uid,
        consentVersion: d.consentVersion || FACE_CONSENT_VERSION,
        updatedAt: d.updatedAt || Date.now(),
      };
      write(`${CONSENT_CACHE_PREFIX}${uid}`, rec);
      return rec;
    }
  } catch {
    // Offline or Firestore rules not yet deployed: fall back to cached record if any
    const cached = read<FaceConsentRecord>(`${CONSENT_CACHE_PREFIX}${uid}`);
    if (cached && cached.consentBy === uid) return cached;
  }
  return null;
}

export async function saveFaceConsent(
  uid: string,
  status: FaceConsentStatus,
  consentAt?: number,
): Promise<FaceConsentRecord> {
  const now = Date.now();
  const record: FaceConsentRecord = {
    status,
    consentAt: typeof consentAt === "number" && consentAt > 0 ? consentAt : now,
    consentBy: uid,
    consentVersion: FACE_CONSENT_VERSION,
    updatedAt: now,
  };
  write(`${CONSENT_CACHE_PREFIX}${uid}`, record);
  try {
    await setDoc(doc(db, "faceConsents", uid), record);
  } catch {
    // Keep local cache so the user is not nagged while offline
  }
  return record;
}

// ---------- Server API helpers ----------
async function getBearerHeaders(): Promise<Record<string, string> | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const idToken = await user.getIdToken();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${idToken}`,
  };
}

/** Uploads 1 tightly cropped <=256x256 EXIF-stripped JPEG to POST /api/face/photo for AES-256-GCM encryption. */
export async function uploadEncryptedFacePhoto(
  photoBase64: string,
  consentAt: number,
): Promise<{ ok: boolean; status: number; error?: string }> {
  const headers = await getBearerHeaders();
  if (!headers) return { ok: false, status: 401, error: "not-signed-in" };
  try {
    const res = await fetch(apiUrl("/api/face/photo"), {
      method: "POST",
      headers,
      cache: "no-store",
      body: JSON.stringify({
        photoBase64,
        consentVersion: FACE_CONSENT_VERSION,
        consentAt,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string };
    return { ok: res.ok && !!data.success, status: res.status, error: data.error };
  } catch {
    return { ok: false, status: 0, error: "network" };
  }
}

/** Reads the signed-in student's face login status (never returns raw photo bytes). */
export async function fetchMyFaceStatus(uid: string): Promise<MyFaceCloudStatus> {
  const fallbackLocal = {
    ok: false,
    status: 0,
    enabled: !!getFaceProfile(uid) || isCloudFaceEnabled(uid),
    hasPhoto: false,
    consentAt: null as number | null,
    consentVersion: null as number | null,
    createdAt: null as number | null,
  };
  try {
    const headers = await getBearerHeaders();
    if (headers) {
      const res = await fetch(apiUrl("/api/face/me"), { method: "GET", headers, cache: "no-store" });
      if (res.ok) {
        const d = (await res.json()) as {
          success?: boolean;
          enabled?: boolean;
          hasPhoto?: boolean;
          consentAt?: number | null;
          consentVersion?: number | null;
          createdAt?: number | null;
        };
        if (d.success) {
          if (d.enabled) setCloudFaceEnabled(uid);
          return {
            ok: true,
            status: res.status,
            enabled: !!d.enabled,
            hasPhoto: !!d.hasPhoto,
            consentAt: d.consentAt ?? null,
            consentVersion: d.consentVersion ?? null,
            createdAt: d.createdAt ?? null,
          };
        }
      }
    }
  } catch {
    // Fall back to owner-only Firestore read
  }
  try {
    const snap = await getDoc(doc(db, "faceLogins", uid));
    if (snap.exists()) {
      const d = snap.data() as {
        enabled?: boolean;
        photoPath?: string;
        consentAt?: number;
        consentVersion?: number;
        createdAt?: number;
      };
      return {
        ok: true,
        status: 200,
        enabled: d.enabled !== false,
        hasPhoto: typeof d.photoPath === "string" && d.photoPath.length > 0,
        consentAt: typeof d.consentAt === "number" ? d.consentAt : null,
        consentVersion: typeof d.consentVersion === "number" ? d.consentVersion : null,
        createdAt: typeof d.createdAt === "number" ? d.createdAt : null,
      };
    }
  } catch {
    // Ignore
  }
  return fallbackLocal;
}

/** One-time owner-only fetch of decrypted face photo for "Xem và xoá dữ liệu khuôn mặt của tôi". Caller MUST revoke blobUrl! */
export async function fetchMyDecryptedFacePhoto(): Promise<{ ok: boolean; blobUrl?: string; status: number; error?: string }> {
  const user = auth.currentUser;
  if (!user) return { ok: false, status: 401, error: "not-signed-in" };
  try {
    const idToken = await user.getIdToken();
    const res = await fetch(apiUrl("/api/face/photo"), {
      method: "GET",
      headers: { Authorization: `Bearer ${idToken}` },
      cache: "no-store",
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, status: res.status, error: data.error || "failed" };
    }
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    return { ok: true, blobUrl, status: 200 };
  } catch {
    return { ok: false, status: 0, error: "network" };
  }
}

/** Notifies linked parent (without blocking the student) when the student enables face login. */
export async function notifyParentFaceEnabled(uid: string, hasPhoto: boolean): Promise<void> {
  try {
    if (!getFamilyId()) await adoptFamilyFromAccount(uid).catch(() => {});
    let familyId = getFamilyId();
    if (!familyId) {
      const roleDoc = await fetchAccountRole(uid).catch(() => null);
      familyId = roleDoc?.familyId || null;
    }
    if (!familyId) return;
    await updateFamilyFaceStatus(familyId, { enabled: true, hasPhoto, updatedAt: Date.now() }, uid).catch(() => {});
    await pushFamilyAlert(familyId, {
      at: Date.now(),
      kind: "account",
      text: "Con đã bật đăng nhập bằng khuôn mặt",
    }).catch(() => {});
  } catch {
    // Non-blocking notification
  }
}

/** Deletes all face data (Storage file, Firestore faceLogins/{uid}, local device profile) for the signed-in student. */
export async function deleteMyFaceData(opts?: { includeAccountCleanup?: boolean }): Promise<{ ok: boolean; error?: string }> {
  const user = auth.currentUser;
  const uid = user?.uid;
  clearLocalFaceData();
  if (!uid) return { ok: true };

  let serverOk = false;
  let serverErr: string | undefined;
  try {
    const headers = await getBearerHeaders();
    if (headers) {
      const res = await fetch(apiUrl("/api/face/delete"), {
        method: "POST",
        headers,
        cache: "no-store",
        body: JSON.stringify({ includeAccountCleanup: !!opts?.includeAccountCleanup }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string };
      serverOk = res.ok && !!data.success;
      if (!serverOk) serverErr = data.error;
    }
  } catch {
    serverErr = "network";
  }

  // Fallback client cleanup of Firestore docs (works even if server Admin SDK is not configured)
  await deleteDoc(doc(db, "faceLogins", uid)).catch(() => {});
  if (opts?.includeAccountCleanup) {
    await deleteDoc(doc(db, "faceConsents", uid)).catch(() => {});
    write(`${CONSENT_CACHE_PREFIX}${uid}`, null);
  } else {
    await saveFaceConsent(uid, "deleted").catch(() => {});
  }

  // Sync disabled status to linked family if any
  const familyId = getFamilyId() || (await fetchAccountRole(uid).catch(() => null))?.familyId || null;
  if (familyId) {
    await updateFamilyFaceStatus(familyId, { enabled: false, hasPhoto: false, updatedAt: Date.now() }, uid).catch(() => {});
  }

  return serverOk || serverErr === "not-configured"
    ? { ok: true }
    : { ok: true, error: serverErr };
}

/** Parent action: disables and deletes the linked child's face data (Storage + faceLogins + child's local device). */
export async function deleteChildFaceDataAsParent(
  familyId: string,
  parentName?: string,
): Promise<{ ok: boolean; error?: string }> {
  const user = auth.currentUser;
  if (!user) return { ok: false, error: "Hãy đăng nhập tài khoản phụ huynh trước." };

  let serverOk = false;
  let serverStatus = 0;
  try {
    const headers = await getBearerHeaders();
    if (headers) {
      const res = await fetch(apiUrl("/api/face/delete"), {
        method: "POST",
        headers,
        cache: "no-store",
        body: JSON.stringify({ familyId }),
      });
      serverStatus = res.status;
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string };
      serverOk = res.ok && !!data.success;
      if (res.status === 403) {
        return { ok: false, error: "Tài khoản này chưa được liên kết quyền phụ huynh với gia đình này." };
      }
      if (res.status === 429) {
        return { ok: false, error: "Thao tác quá nhanh, vui lòng đợi một chút rồi thử lại." };
      }
    }
  } catch {
    // Fall through to family doc signal
  }

  // Always update families/{familyId}.faceLogin so the child's device immediately clears local face unlock
  const now = Date.now();
  try {
    await updateFamilyFaceStatus(familyId, {
      enabled: false,
      hasPhoto: false,
      updatedAt: now,
      disabledByParentAt: now,
      disabledByParentName: (parentName || user.displayName || "Phụ huynh").slice(0, 60),
    });
  } catch {
    if (!serverOk) {
      return { ok: false, error: "Chưa xoá được dữ liệu khuôn mặt của con. Vui lòng thử lại." };
    }
  }

  if (!serverOk && serverStatus !== 503) {
    return { ok: true, error: "Đã tắt đăng nhập khuôn mặt trên máy của con (máy chủ đám mây chưa phản hồi)." };
  }
  return { ok: true };
}

/** Deletes the student's face biometric data first, then removes their user doc & Firebase Auth account. */
export async function deleteCurrentAccountWithFaceData(
  user: User,
): Promise<{ ok: boolean; requiresReauth?: boolean; error?: string }> {
  await deleteMyFaceData({ includeAccountCleanup: true });
  await deleteDoc(doc(db, "users", user.uid)).catch(() => {});
  try {
    await deleteUser(user);
    return { ok: true };
  } catch (e: any) {
    const code = String(e?.code || "");
    if (code.includes("requires-recent-login")) {
      return {
        ok: false,
        requiresReauth: true,
        error: "Dữ liệu khuôn mặt đã được xoá. Để xoá hoàn toàn tài khoản, vui lòng đăng xuất rồi đăng nhập lại và bấm xoá tài khoản ngay sau đó.",
      };
    }
    return {
      ok: false,
      error: "Dữ liệu khuôn mặt đã được xoá, nhưng chưa xoá được tài khoản Google lúc này. Bạn thử lại sau nhé.",
    };
  }
}

// ---------- MediaPipe FaceLandmarker + tight face crop ----------
const REMOTE_MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
let landmarkerP: Promise<FaceLandmarker> | null = null;
export function loadFaceLandmarker() {
  return (landmarkerP ??= (async () => {
    const { FilesetResolver, FaceLandmarker } = await import("@mediapipe/tasks-vision");
    const base = new URL(import.meta.env.BASE_URL, location.href).href;
    const files = await FilesetResolver.forVisionTasks(base + "mediapipe");
    const opts = (delegate: "GPU" | "CPU", model: string) => ({
      baseOptions: { modelAssetPath: model, delegate },
      runningMode: "VIDEO" as const,
      numFaces: 1,
      outputFaceBlendshapes: true,
      // lower than the 0.5 default so a dim room still finds and tracks the face
      minFaceDetectionConfidence: 0.3,
      minFacePresenceConfidence: 0.3,
      minTrackingConfidence: 0.3,
    });
    const make = (model: string) =>
      FaceLandmarker.createFromOptions(files, opts("GPU", model)).catch(() => FaceLandmarker.createFromOptions(files, opts("CPU", model)));
    // the apps ship the model; a web copy without it (AI Studio) falls back to Google's copy
    return make(base + "models/face_landmarker.task").catch(() => make(REMOTE_MODEL));
  })().catch((e) => {
    landmarkerP = null;
    throw e;
  }));
}

/**
 * Captures exactly 1 tightly cropped face JPEG (max 256x256, quality 0.80) drawn on a fresh canvas
 * so all EXIF/GPS/camera metadata is stripped. Returns base64 JPEG data URL or null.
 */
export function captureCroppedFaceJpeg(video: HTMLVideoElement, lm: NormalizedLandmark[]): string | null {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh || !lm || lm.length < 10) return null;

  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;
  for (const p of lm) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const boxW = (maxX - minX) * vw;
  const boxH = (maxY - minY) * vh;
  if (boxW < 40 || boxH < 40) return null;

  // Tight square crop around the face with 22% padding so forehead & chin stay cleanly framed
  const side = Math.min(Math.min(vw, vh), Math.max(boxW, boxH) * 1.24);
  const cx = ((minX + maxX) / 2) * vw;
  const cy = ((minY + maxY) / 2) * vh;
  const sx = Math.max(0, Math.min(vw - side, cx - side / 2));
  const sy = Math.max(0, Math.min(vh - side, cy - side / 2));

  const outSize = Math.max(64, Math.min(256, Math.round(side)));
  const canvas = document.createElement("canvas");
  canvas.width = outSize;
  canvas.height = outSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(video, sx, sy, side, side, 0, 0, outSize, outSize);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
  // Immediately release canvas backing store
  canvas.width = 0;
  canvas.height = 0;
  return dataUrl.startsWith("data:image/jpeg;base64,") ? dataUrl : null;
}

// Rigid points only (brows, eye corners, nose, cheekbones, jaw, chin): eyelids and lips move too much.
const POINTS = [1, 4, 6, 168, 10, 152, 199, 175, 234, 454, 172, 397, 58, 288, 98, 327, 50, 280, 70, 300, 105, 334, 107, 336, 33, 133, 362, 263, 61, 291];

/**
 * Face shape as numbers: the points above, moved so the eyes' midpoint is 0, turned so the eyes are level and
 * scaled by the eye distance. Returns null when the face is turned too far to compare fairly.
 */
export function faceVector(lm: NormalizedLandmark[], w: number, h: number): number[] | null {
  const P = (i: number) => [lm[i].x * w, lm[i].y * h];
  const mid = (a: number, b: number) => [(P(a)[0] + P(b)[0]) / 2, (P(a)[1] + P(b)[1]) / 2];
  const L = mid(33, 133);
  const R = mid(362, 263);
  const ox = (L[0] + R[0]) / 2;
  const oy = (L[1] + R[1]) / 2;
  const dx = R[0] - L[0];
  const dy = R[1] - L[1];
  const d = Math.hypot(dx, dy);
  if (d < 1) return null;
  const c = dx / d;
  const s = dy / d;
  const out: number[] = [];
  for (const i of POINTS) {
    const [x, y] = P(i);
    const px = x - ox;
    const py = y - oy;
    out.push((px * c + py * s) / d, (-px * s + py * c) / d);
  }
  // nose tip far from the eyes' centre line = head turned left/right
  return Math.abs(out[0]) > 0.18 ? null : out;
}

export const faceDistance = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length);

/** How alike a frame is to the saved face, 0..1. 0.7 (70%) sits at the profile's threshold, never tighter than
 *  0.07: still enrolment frames gave thresholds of 0.03 that a slightly different light or angle could not meet. */
export const FACE_PASS = 0.7;
export function faceSimilarity(vec: number[], p: Pick<FaceProfile, "template" | "thr">) {
  const t = Math.max(p.thr, 0.07);
  return Math.max(0, Math.min(1, 1 - (0.3 * faceDistance(vec, p.template)) / t));
}

/** Template = average of the enrolment frames; threshold from how much those frames varied. */
export function buildProfile(uid: string, name: string, frames: number[][]): FaceProfile {
  const template = frames[0].map((_, i) => frames.reduce((s, f) => s + f[i], 0) / frames.length);
  const spread = frames.reduce((s, f) => s + faceDistance(f, template), 0) / frames.length;
  const thr = Math.min(0.06, Math.max(0.03, spread * 3));
  return { uid, name, template, thr, enrolledAt: Date.now() };
}

/** Tip when the face is too far, too close or off-centre in the frame (landmarks are 0..1 of the image). */
export function framingHint(lm: NormalizedLandmark[]): string | null {
  const xs = lm.map((p) => p.x);
  const ys = lm.map((p) => p.y);
  const w = Math.max(...xs) - Math.min(...xs);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  if (w < 0.22) return "Bạn ngồi lại gần camera hơn một chút nhé";
  if (w > 0.7) return "Bạn lùi ra xa camera một chút nhé";
  if (Math.abs(cx - 0.5) > 0.2 || Math.abs(cy - 0.5) > 0.22) return "Bạn đưa mặt vào giữa khung hình nhé";
  return null;
}

/** Tip from how the head is turned compared with the saved face (nose tip is the first point of the vector). */
export function poseHint(vec: number[], template: number[]): string | null {
  const dx = vec[0] - template[0];
  const dy = vec[1] - template[1];
  if (Math.abs(dx) > 0.06) return "Bạn quay mặt nhìn thẳng vào camera nhé";
  if (dy < -0.08) return "Bạn cúi đầu xuống một chút nhé";
  if (dy > 0.08) return "Bạn ngẩng đầu lên một chút nhé";
  return null;
}

/** Both eyes closed in this frame (for the blink that a printed photo cannot do). */
export const isBlink = (shapes?: { categoryName: string; score: number }[]) =>
  !!shapes && ["eyeBlinkLeft", "eyeBlinkRight"].every((n) => (shapes.find((c) => c.categoryName === n)?.score ?? 0) > 0.35);
