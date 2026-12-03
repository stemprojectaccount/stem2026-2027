// "Mở khoá bằng khuôn mặt": after a normal Google sign-in the student can let this device remember their face.
// "Đăng xuất" then only locks the app (the Firebase session stays on the device), and looking at the camera
// and blinking unlocks it. Everything runs on the device (MediaPipe face landmarks); only a short list of
// numbers describing the face shape is kept, in localStorage, never a photo, and nothing is uploaded.
// shortcut: face-shape matching is a convenience lock, not strong security (a look-alike may pass);
// upgrade to a real face-embedding model if it ever guards something sensitive.
import type { FaceLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";

const KEY = "smartstudy_face_unlock";
const LOCK_KEY = "smartstudy_face_locked";

export interface FaceProfile {
  uid: string;
  name: string;
  template: number[];
  thr: number;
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
export const saveFaceProfile = (p: FaceProfile | null) => write(KEY, p);
/** uid whose session is locked behind the face check, or null. */
export const getFaceLock = (): string | null => read<string>(LOCK_KEY);
export const setFaceLock = (uid: string | null) => write(LOCK_KEY, uid);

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
  return { uid, name, template, thr };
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
