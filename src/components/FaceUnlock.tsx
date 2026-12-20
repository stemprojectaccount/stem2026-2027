// UI for "Đăng nhập / Mở khoá bằng khuôn mặt" (logic and privacy notes in src/lib/faceUnlock.ts).
import { useEffect, useRef, useState } from "react";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { Camera, Check, Eye, EyeOff, Loader2, Lock, LogOut, RefreshCw, ScanFace, ShieldCheck, Trash2, X } from "lucide-react";
import { WhaleMascot } from "./CustomMascots";
import {
  buildProfile,
  captureCroppedFaceJpeg,
  clearLocalFaceLockout,
  deleteMyFaceData,
  FACE_CONSENT_VERSION,
  FACE_PASS,
  FACE_STATE_EVENT,
  faceSimilarity,
  faceVector,
  fetchMyDecryptedFacePhoto,
  fetchMyFaceStatus,
  framingHint,
  getFaceProfile,
  getLocalFaceLockoutRemainingMs,
  hasCameraDevice,
  isBlink,
  isCloudFaceEnabled,
  isLocalFaceLocked,
  loadFaceLandmarker,
  notifyParentFaceEnabled,
  poseHint,
  readFaceConsent,
  recordLocalFaceFailure,
  applyServerFaceLockout,
  saveFaceConsent,
  saveFaceProfile,
  setCloudFaceEnabled,
  uploadEncryptedFacePhoto,
  type MyFaceCloudStatus,
} from "../lib/faceUnlock";
import { formatLockoutRemaining } from "../lib/faceLockout";
import { signInWithCustomToken } from "firebase/auth";
import { auth } from "../firebase";
import { apiUrl } from "../lib/apiBase";

const postJson = (path: string, body: unknown, extraHeaders: Record<string, string> = {}) =>
  fetch(apiUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json", ...extraHeaders },
    cache: "no-store",
    body: JSON.stringify(body),
  }).then(async (r) => ({
    status: r.status,
    data: (await r.json().catch(() => ({}))) as {
      success?: boolean;
      error?: string;
      token?: string;
      name?: string;
      lockedUntil?: number;
      retryAfterSec?: number;
      attemptsRemaining?: number;
    },
  }));

const serverErr = (status: number, error?: string) =>
  status === 503 || error === "not-configured"
    ? "Máy chủ chưa bật đăng nhập bằng khuôn mặt."
    : status === 429
      ? "Thử nhiều lần quá, bạn đợi một phút rồi thử lại nhé."
      : "Chưa kết nối được máy chủ, bạn thử lại nhé.";

/** Send (or remove) this student's face numbers so any device can sign them in by face. */
async function syncCloudFace(uid: string, on: boolean, consentAt?: number): Promise<string | null> {
  const user = auth.currentUser;
  const prof = getFaceProfile(uid);
  if (!user || user.uid !== uid || (on && !prof)) return "Bạn đăng nhập và ghi nhớ khuôn mặt trước nhé.";
  try {
    const idToken = await user.getIdToken();
    const { status, data } = await postJson(
      "/api/face/enroll",
      on
        ? {
            idToken,
            template: prof!.template,
            thr: prof!.thr,
            name: prof!.name,
            consentAt: consentAt || Date.now(),
            consentVersion: FACE_CONSENT_VERSION,
          }
        : { idToken, off: true },
      { Authorization: `Bearer ${idToken}` },
    );
    if (!data.success) return serverErr(status, data.error);
    setCloudFaceEnabled(on ? uid : null);
    return null;
  } catch {
    return serverErr(0);
  }
}

type Frame = {
  vec: number[] | null;
  face: boolean;
  blink: boolean;
  framing: string | null;
  dark: boolean;
  landmarks?: NormalizedLandmark[];
  video?: HTMLVideoElement;
};

/** Front camera + face landmarks, one result per video frame while `active`. */
function useFaceCamera(active: boolean, onFrame: (f: Frame) => void) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cb = useRef(onFrame);
  cb.current = onFrame;
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!active) return;
    let stopped = false;
    let raf = 0;
    let stream: MediaStream | null = null;
    setState("loading");
    setError("");
    const streamP = navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "user", width: 640, height: 480 } })
      .then((s) => {
        if (stopped) {
          s.getTracks().forEach((t) => t.stop());
          return null;
        }
        stream = s;
        return s;
      });
    Promise.all([loadFaceLandmarker(), streamP])
      .then(async ([lm, s]) => {
        const v = videoRef.current;
        if (!s || stopped || !v) {
          s?.getTracks().forEach((t) => t.stop());
          return;
        }
        v.srcObject = s;
        await v.play().catch(() => {});
        if (stopped) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        setState("ready");
        let last = -1;
        // average brightness of a tiny copy of the picture, about once a second
        const probe = document.createElement("canvas");
        probe.width = 32;
        probe.height = 24;
        const pctx = probe.getContext("2d", { willReadFrequently: true });
        let dark = false;
        let lastProbe = 0;
        const tick = () => {
          if (stopped) return;
          if (v.readyState >= 2 && v.currentTime !== last) {
            last = v.currentTime;
            const r = lm.detectForVideo(v, performance.now());
            const pts = r.faceLandmarks?.[0];
            if (pctx && performance.now() - lastProbe > 1000) {
              lastProbe = performance.now();
              pctx.drawImage(v, 0, 0, 32, 24);
              const d = pctx.getImageData(0, 0, 32, 24).data;
              let sum = 0;
              for (let i = 0; i < d.length; i += 4) sum += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
              dark = sum / (d.length / 4) < 60;
            }
            cb.current({
              face: !!pts,
              vec: pts ? faceVector(pts, v.videoWidth, v.videoHeight) : null,
              blink: isBlink(r.faceBlendshapes?.[0]?.categories),
              framing: pts ? framingHint(pts) : null,
              dark,
              landmarks: pts,
              video: v,
            });
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      })
      .catch((e: Error) => {
        stream?.getTracks().forEach((t) => t.stop());
        stream = null;
        if (stopped) return;
        setState("error");
        setError(
          e?.name === "NotAllowedError"
            ? "Chưa được phép dùng camera. Hãy cho phép camera rồi thử lại."
            : e?.name === "NotFoundError"
              ? "Không tìm thấy camera trên máy này."
              : "Chưa bật được nhận diện khuôn mặt trên máy này.",
        );
      });
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
      if (videoRef.current) videoRef.current.srcObject = null;
    };
  }, [active]);

  return { videoRef, state, error };
}

function CameraView({ videoRef, ok }: { videoRef: React.RefObject<HTMLVideoElement | null>; ok: boolean }) {
  return (
    <div className={`relative mx-auto aspect-square w-56 overflow-hidden rounded-full border-[6px] bg-slate-900 shadow-lg transition-colors sm:w-64 ${ok ? "border-emerald-400" : "border-[#b2ebe2]"}`}>
      {/* mirrored, like a mirror: easier to look straight at */}
      <video ref={videoRef} muted playsInline className="h-full w-full -scale-x-100 object-cover" />
    </div>
  );
}

const ENROLL_FRAMES = 25;

/** Remembers the signed-in student's face (liveness blink + vector + optional AES-256-GCM encrypted cloud photo). */
export function FaceEnrollDialog({
  uid,
  name,
  onClose,
  syncCloudPhoto = true,
  consentAt,
}: {
  uid: string;
  name: string;
  onClose: (saved: boolean) => void;
  syncCloudPhoto?: boolean;
  consentAt?: number;
}) {
  const frames = useRef<number[][]>([]);
  const blinked = useRef(false);
  const croppedPhotoRef = useRef<string | null>(null);
  const finishingRef = useRef(false);
  const [count, setCount] = useState(0);
  const [hint, setHint] = useState("Nhìn thẳng vào camera");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    return () => {
      // Ensure ephemeral photo buffer never lingers in memory after unmount
      croppedPhotoRef.current = null;
    };
  }, []);

  const finalizeEnrollment = async () => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    setSaving(true);
    const ts = consentAt || Date.now();
    const prof = buildProfile(uid, name, frames.current);
    saveFaceProfile(prof);
    await saveFaceConsent(uid, "accepted", ts).catch(() => {});

    let photoSaved = false;
    let extraNote = "";
    const enrollErr = await syncCloudFace(uid, true, ts);
    if (syncCloudPhoto && croppedPhotoRef.current) {
      const b64 = croppedPhotoRef.current;
      croppedPhotoRef.current = null;
      const up = await uploadEncryptedFacePhoto(b64, ts);
      if (up.ok) {
        photoSaved = true;
      } else if (up.status === 503) {
        extraNote = "Đã lưu nhận diện khuôn mặt. Ảnh mã hoá trên đám mây chưa sẵn sàng trên máy chủ nên hệ thống dùng chế độ nhận diện tiêu chuẩn.";
      } else if (up.error) {
        extraNote = "Đã lưu nhận diện khuôn mặt (ảnh sao lưu mã hoá tạm chưa tải lên được, bạn có thể thử lại trong Cài đặt).";
      }
    } else {
      croppedPhotoRef.current = null;
    }

    if (enrollErr && !extraNote) {
      extraNote = "Đã ghi nhớ khuôn mặt trên máy này. Khi máy chủ sẵn sàng, bạn có thể bật đồng bộ trên máy khác trong Cài đặt.";
    }

    // Non-blocking notification to linked parent (does not block student's decision)
    void notifyParentFaceEnabled(uid, photoSaved);

    setNote(extraNote);
    setSaving(false);
    setDone(true);
  };

  const { videoRef, state, error } = useFaceCamera(!done && !saving, (f) => {
    if (finishingRef.current) return;
    if (!f.face) return setHint("Chưa thấy khuôn mặt, bạn đưa mặt vào giữa khung nhé");
    if (f.framing) return setHint(f.framing);
    if (!f.vec) return setHint("Bạn quay mặt thẳng vào camera nhé");

    if (f.blink) {
      blinked.current = true;
    } else if (frames.current.length < ENROLL_FRAMES) {
      frames.current.push(f.vec);
      setCount(frames.current.length);
      // Capture exactly 1 tightly cropped <=256x256 EXIF-stripped JPEG on a clear mid-enrollment open-eye frame
      if (syncCloudPhoto && !croppedPhotoRef.current && frames.current.length >= 10 && f.video && f.landmarks) {
        croppedPhotoRef.current = captureCroppedFaceJpeg(f.video, f.landmarks);
      }
    }

    if (frames.current.length >= ENROLL_FRAMES && blinked.current) {
      void finalizeEnrollment();
    } else if (frames.current.length >= ENROLL_FRAMES) {
      setHint("Chớp mắt một cái để xác nhận người thật nhé");
    } else {
      setHint("Giữ yên một chút rồi chớp mắt tự nhiên…");
    }
  });

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="face-enroll-title" className="fixed inset-0 z-[400] flex items-center justify-center bg-slate-950/55 p-4">
      <div className="w-full max-w-sm space-y-4 rounded-3xl border-2 border-[#b2ebe2] bg-white p-6 text-center shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="face-enroll-title" className="font-display text-xl font-black text-[#134e4a]">Đăng ký khuôn mặt</h2>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              croppedPhotoRef.current = null;
              onClose(done);
            }}
            aria-label="Đóng"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#f0fdfa] disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {done ? (
          <>
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100">
              <Check className="h-12 w-12 text-emerald-600" aria-hidden />
            </div>
            <p className="font-bold text-[#0f766e]">
              Xong rồi! Khuôn mặt của bạn đã được lưu an toàn. Bạn có thể xem hoặc xoá bất cứ lúc nào trong Cài đặt.
            </p>
            {note && <p className="rounded-2xl bg-[#f0fdfa] p-3 text-xs font-medium text-slate-600">{note}</p>}
            <button type="button" onClick={() => onClose(true)} className="ss-btn-grad min-h-[48px] w-full rounded-2xl font-black text-white">
              Đóng
            </button>
          </>
        ) : saving ? (
          <div className="space-y-3 py-6">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#0d9488]" aria-hidden />
            <p role="status" className="text-sm font-bold text-[#0f766e]">Đang mã hoá và lưu dữ liệu khuôn mặt an toàn…</p>
          </div>
        ) : state === "error" ? (
          <p role="alert" className="rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-800">{error}</p>
        ) : (
          <>
            <CameraView videoRef={videoRef} ok={count > 0} />
            <div className="h-2.5 overflow-hidden rounded-full bg-[#ccfbf1]" aria-hidden>
              <div className="h-full rounded-full bg-[#0d9488] transition-all" style={{ width: `${(count / ENROLL_FRAMES) * 100}%` }} />
            </div>
            <p role="status" className="text-sm font-bold text-[#0f766e]">{state === "loading" ? "Đang bật camera…" : hint}</p>
            <p className="text-xs text-slate-600">
              Ảnh được cắt sát khuôn mặt, xoá thông tin vị trí và mã hoá an toàn; bạn có thể xoá bất cứ lúc nào trong Cài đặt.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * First-time student consent dialog (Decree 13/2023/NĐ-CP).
 * Never opens the camera until the student explicitly clicks "Có".
 */
export function FaceConsentPrompt({
  uid,
  name,
  enabled,
}: {
  uid: string;
  name: string;
  enabled: boolean;
}) {
  const [showAsk, setShowAsk] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [consentTs, setConsentTs] = useState<number>(0);
  const [busy, setBusy] = useState(false);
  const checkedUidRef = useRef<string>("");

  useEffect(() => {
    if (!enabled || !uid) {
      setShowAsk(false);
      return;
    }
    if (checkedUidRef.current === uid) return;
    let alive = true;
    let waitTimer: number | undefined;

    const runCheck = async () => {
      if (!alive) return;
      if (typeof document !== "undefined" && document.querySelector('[data-student-gate="open"]')) {
        waitTimer = window.setTimeout(() => void runCheck(), 800);
        return;
      }
      const [hasCam, existingConsent] = await Promise.all([hasCameraDevice(), readFaceConsent(uid)]);
      if (!alive) return;
      checkedUidRef.current = uid;
      if (!hasCam || existingConsent) return;
      // Also skip if already enrolled locally on this device
      if (getFaceProfile(uid)) {
        await saveFaceConsent(uid, "accepted").catch(() => {});
        return;
      }
      setShowAsk(true);
    };

    waitTimer = window.setTimeout(() => void runCheck(), 600);
    return () => {
      alive = false;
      if (waitTimer !== undefined) window.clearTimeout(waitTimer);
    };
  }, [enabled, uid]);

  const handleDecline = async () => {
    if (busy) return;
    setBusy(true);
    await saveFaceConsent(uid, "declined").catch(() => {});
    setBusy(false);
    setShowAsk(false);
  };

  const handleAccept = () => {
    const ts = Date.now();
    setConsentTs(ts);
    setShowAsk(false);
    setEnrolling(true);
  };

  if (enrolling) {
    return (
      <FaceEnrollDialog
        uid={uid}
        name={name}
        syncCloudPhoto
        consentAt={consentTs}
        onClose={(saved) => {
          setEnrolling(false);
          if (!saved) {
            // Closed camera before completing: record declined so we don't nag again automatically
            void saveFaceConsent(uid, "declined").catch(() => {});
          }
        }}
      />
    );
  }

  if (!showAsk) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="face-consent-title"
      aria-describedby="face-consent-desc"
      className="fixed inset-0 z-[390] flex items-center justify-center bg-slate-950/55 p-4"
    >
      <div className="relative w-full max-w-md space-y-4 rounded-3xl border-2 border-[#b2ebe2] bg-white p-6 text-center shadow-2xl">
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleDecline()}
          aria-label="Đóng"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-[#0f766e] hover:bg-[#f0fdfa] disabled:opacity-50"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-[#f0fdfa] border border-[#b2ebe2]">
          <WhaleMascot mood="hello" size={72} />
        </div>

        <h2 id="face-consent-title" className="font-display text-lg font-black leading-snug text-[#134e4a]">
          Bạn có muốn hệ thống lưu trữ hình ảnh khuôn mặt của bạn để thuận tiện cho lần đăng nhập khác không?
        </h2>

        <p id="face-consent-desc" className="text-xs leading-relaxed text-slate-600">
          Ảnh được mã hoá an toàn, chỉ dùng để đăng nhập, bạn có thể xoá bất cứ lúc nào trong Cài đặt.
        </p>

        <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleDecline()}
            className="min-h-[48px] rounded-2xl border-2 border-[#b2ebe2] bg-white px-4 text-sm font-bold text-[#0f766e] hover:bg-[#f0fdfa] disabled:opacity-60"
          >
            Không, cảm ơn
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleAccept}
            className="ss-btn-grad min-h-[48px] rounded-2xl px-4 text-sm font-black text-white disabled:opacity-60"
          >
            Có
          </button>
        </div>
      </div>
    </div>
  );
}

/** Owner-only modal: "Xem và xoá dữ liệu khuôn mặt của tôi" (fetches decrypted photo one-time, Cache-Control: no-store). */
function FaceDataPrivacyModal({
  uid,
  status,
  onClose,
  onDeleted,
}: {
  uid: string;
  status: MyFaceCloudStatus | null;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [photoErr, setPhotoErr] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteErr, setDeleteErr] = useState("");
  const blobUrlRef = useRef<string | null>(null);

  const revokePhoto = () => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setPhotoUrl(null);
  };

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  const loadPhotoOnce = async () => {
    setLoadingPhoto(true);
    setPhotoErr("");
    revokePhoto();
    const res = await fetchMyDecryptedFacePhoto();
    setLoadingPhoto(false);
    if (res.ok && res.blobUrl) {
      blobUrlRef.current = res.blobUrl;
      setPhotoUrl(res.blobUrl);
    } else if (res.status === 404 || res.error === "no-photo") {
      setPhotoErr("Chưa có ảnh khuôn mặt nào được lưu trên đám mây.");
    } else if (res.status === 503 || res.error === "photo-key-missing") {
      setPhotoErr("Máy chủ chưa cấu hình khoá giải mã ảnh khuôn mặt (FACE_PHOTO_KEY).");
    } else {
      setPhotoErr("Chưa tải được ảnh khuôn mặt lúc này. Bạn thử lại sau nhé.");
    }
  };

  const handleDeleteAll = async () => {
    setDeleting(true);
    setDeleteErr("");
    revokePhoto();
    const res = await deleteMyFaceData();
    setDeleting(false);
    if (!res.ok) {
      setDeleteErr(res.error || "Chưa xoá được dữ liệu khuôn mặt.");
      return;
    }
    onDeleted();
    onClose();
  };

  const hasLocal = !!getFaceProfile(uid);
  const hasCloud = !!status?.enabled || isCloudFaceEnabled(uid);
  const hasPhoto = !!status?.hasPhoto;
  const fmtDate = (ms?: number | null) =>
    ms ? new Date(ms).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }) : "Chưa có";

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="face-privacy-modal-title" className="fixed inset-0 z-[410] flex items-center justify-center bg-slate-950/55 p-4">
      <div className="w-full max-w-md space-y-4 rounded-3xl border-2 border-[#b2ebe2] bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <h2 id="face-privacy-modal-title" className="font-display text-lg font-black text-[#134e4a]">
            Xem và xoá dữ liệu khuôn mặt của tôi
          </h2>
          <button
            type="button"
            onClick={() => {
              revokePhoto();
              onClose();
            }}
            aria-label="Đóng"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#0f766e] hover:bg-[#f0fdfa]"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <div className="space-y-2 rounded-2xl border border-[#ccfbf1] bg-[#f0fdfa] p-4 text-sm text-[#134e4a]">
          <p className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Trạng thái:</span>
            <strong className="text-[#0f766e]">{hasLocal || hasCloud ? "Đang bật" : "Đang tắt"}</strong>
          </p>
          <p className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Ảnh mã hoá trên đám mây:</span>
            <strong className="text-[#0f766e]">{hasPhoto ? "Có (AES-256-GCM)" : "Không có"}</strong>
          </p>
          <p className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Đồng ý lưu lúc:</span>
            <strong className="text-xs">{fmtDate(status?.consentAt || status?.createdAt)}</strong>
          </p>
        </div>

        <div className="space-y-2">
          {photoUrl ? (
            <div className="space-y-2 text-center">
              <img
                src={photoUrl}
                alt="Ảnh khuôn mặt đã đăng ký của bạn"
                className="mx-auto h-44 w-44 rounded-2xl border-2 border-[#b2ebe2] object-cover shadow"
              />
              <p className="text-xs text-slate-500">Ảnh chỉ hiển thị một lần và không được lưu vào bộ nhớ trình duyệt.</p>
              <button
                type="button"
                onClick={revokePhoto}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#b2ebe2] px-3 text-xs font-bold text-[#0f766e] hover:bg-[#f0fdfa]"
              >
                <EyeOff className="h-4 w-4" aria-hidden /> Ẩn ảnh ngay
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={loadingPhoto || (!hasPhoto && !hasCloud)}
              onClick={() => void loadPhotoOnce()}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#b2ebe2] bg-white px-4 text-sm font-bold text-[#0f766e] hover:bg-[#f0fdfa] disabled:opacity-50"
            >
              {loadingPhoto ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
              Xem ảnh khuôn mặt đã lưu (tải một lần)
            </button>
          )}
          {photoErr && <p role="alert" className="rounded-xl bg-amber-50 p-2.5 text-xs font-bold text-amber-900">{photoErr}</p>}
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 space-y-2.5">
          <p className="text-xs leading-relaxed text-rose-900">
            Xoá dữ liệu khuôn mặt sẽ xoá ngay tệp ảnh mã hoá trên Firebase Storage, xoá thông tin nhận diện trên máy chủ và tắt đăng nhập khuôn mặt trên máy này.
          </p>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-black text-white hover:bg-rose-700"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              Xoá dữ liệu khuôn mặt
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-700"
              >
                Huỷ
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleDeleteAll()}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 text-sm font-black text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Trash2 className="h-4 w-4" aria-hidden />}
                Xác nhận xoá
              </button>
            </div>
          )}
          {deleteErr && <p role="alert" className="text-xs font-bold text-rose-800">{deleteErr}</p>}
        </div>
      </div>
    </div>
  );
}

/** Full-screen lock shown after "Đăng xuất" when the face is remembered: look + blink to come back in. */
export function FaceLockScreen({ onUnlock, onSwitchAccount, fullName }: { onUnlock: () => void; onSwitchAccount: () => void; fullName?: string | null }) {
  const profile = getFaceProfile();
  // older profiles saved only the last word of the name: greet with the account's full name
  const who = fullName?.trim() || profile?.name || "bạn";
  const [lockedMs, setLockedMs] = useState<number>(() => getLocalFaceLockoutRemainingMs());
  const locked = lockedMs > 0;
  const [scanning, setScanning] = useState(() => !isLocalFaceLocked());
  const recent = useRef<boolean[]>([]);
  const blinked = useRef(false);
  const [msg, setMsg] = useState("Nhìn thẳng vào camera rồi chớp mắt một cái");
  const [matched, setMatched] = useState(false);
  const startedAt = useRef(Date.now());
  const mismatchSince = useRef<number>(0);
  const tipAt = useRef(0);

  useEffect(() => {
    if (!locked) return;
    setScanning(false);
    const t = window.setInterval(() => {
      const rem = getLocalFaceLockoutRemainingMs();
      setLockedMs(rem);
      if (rem <= 0) {
        setScanning(true);
        startedAt.current = Date.now();
        mismatchSince.current = 0;
        recent.current = [];
        blinked.current = false;
      }
    }, 1000);
    return () => window.clearInterval(t);
  }, [locked]);

  const { videoRef, state, error } = useFaceCamera(scanning && !locked && !!profile, (f) => {
    if (!profile) return;
    const tip = (t: string) => {
      if (Date.now() - tipAt.current < 800) return;
      tipAt.current = Date.now();
      setMsg(t);
    };
    if (!f.face) {
      mismatchSince.current = 0;
      return tip(f.dark ? "Chỗ bạn hơi tối, bạn bật thêm đèn hoặc quay mặt về phía đèn nhé" : "Chưa thấy khuôn mặt, bạn đưa mặt vào giữa khung nhé");
    }
    if (f.framing) return tip(f.framing);
    if (!f.vec) return tip("Bạn quay mặt nhìn thẳng vào camera nhé");
    const sim = faceSimilarity(f.vec, profile);
    const ok = sim >= FACE_PASS;
    recent.current = [...recent.current.slice(-11), ok];
    if (f.blink) blinked.current = true;
    const known = recent.current.filter(Boolean).length >= 6;
    setMatched(known);
    if (known) {
      mismatchSince.current = 0;
    } else if (!ok) {
      const now = Date.now();
      if (!mismatchSince.current) mismatchSince.current = now;
      else if (now - mismatchSince.current >= 6500) {
        mismatchSince.current = now;
        const fail = recordLocalFaceFailure(now);
        if (fail.locked) {
          setScanning(false);
          setLockedMs(getLocalFaceLockoutRemainingMs(now));
          return;
        }
        setMsg(`Chưa nhận ra khuôn mặt (còn ${fail.attemptsRemaining} lần thử trước khi khoá 15 phút).`);
        return;
      }
    }

    if (known && blinked.current) {
      clearLocalFaceLockout();
      setScanning(false);
      setMsg(`Chào ${who}!`);
      setTimeout(onUnlock, 500);
    } else if (known) setMsg("Nhận ra bạn rồi! Chớp mắt một cái để vào");
    else if (!ok)
      tip(
        poseHint(f.vec, profile.template) ??
          (f.dark
            ? "Chỗ bạn hơi tối, bạn bật thêm đèn hoặc quay mặt về phía đèn nhé"
            : Date.now() - startedAt.current > 10000
              ? "Chưa nhận ra bạn. Bạn giữ mặt như lúc đăng ký: nhìn thẳng, không che mặt, rồi giữ yên nhé"
              : "Bạn giữ yên mặt, nhìn thẳng vào camera nhé"),
      );
    else tip("Đang nhận diện, bạn giữ yên một chút nhé…");
  });

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="face-lock-title" className="fixed inset-0 z-[300] flex items-center justify-center bg-gradient-to-b from-[#f0fdfa] to-white p-4">
      <div className="w-full max-w-sm space-y-4 rounded-3xl border-2 border-[#b2ebe2] bg-white p-6 text-center shadow-xl">
        <div className="mx-auto h-20 w-20">
          <WhaleMascot mood="hello" size={80} />
        </div>
        <h1 id="face-lock-title" className="font-display text-2xl font-black text-[#134e4a]">
          {profile ? `Chào ${who}!` : "Mở khoá"}
        </h1>
        {locked ? (
          <div role="alert" className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <Lock className="mx-auto h-8 w-8 text-rose-600" aria-hidden />
            <p className="font-bold">
              Bạn đã thử sai liên tiếp 5 lần. Đăng nhập bằng khuôn mặt tạm khoá trong {formatLockoutRemaining(lockedMs)}.
            </p>
            <p className="text-xs text-rose-800">Vui lòng đăng nhập lại bằng tài khoản Google / mật khẩu của bạn.</p>
          </div>
        ) : state === "error" ? (
          <p role="alert" className="rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-800">{error}</p>
        ) : (
          <>
            <CameraView videoRef={videoRef} ok={matched} />
            <p role="status" aria-live="polite" className="flex min-h-[2.5rem] items-center justify-center gap-2 text-sm font-bold text-[#0f766e]">
              <ScanFace className="h-5 w-5 shrink-0" aria-hidden />
              {state === "loading" ? "Đang bật camera…" : msg}
            </p>
          </>
        )}
        {!locked && state === "error" && (
          <button
            type="button"
            onClick={() => {
              startedAt.current = Date.now();
              mismatchSince.current = 0;
              recent.current = [];
              blinked.current = false;
              setScanning(false);
              setTimeout(() => setScanning(true), 50);
            }}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#b2ebe2] font-black text-[#0f766e]"
          >
            <RefreshCw className="h-5 w-5" aria-hidden />
            Thử lại
          </button>
        )}
        <button
          type="button"
          onClick={onSwitchAccount}
          className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold ${
            locked ? "ss-btn-grad text-white font-black" : "text-[#0f766e] hover:bg-[#f0fdfa]"
          }`}
        >
          <LogOut className="h-4 w-4" aria-hidden />
          {locked ? "Đăng nhập bằng Google / mật khẩu" : "Đăng nhập tài khoản khác"}
        </button>
      </div>
    </div>
  );
}

/** Settings card: turn face login on, view/delete encrypted face data, or delete immediately. */
export function FaceUnlockSetting({ uid, name }: { uid: string; name: string }) {
  const [on, setOn] = useState(() => !!getFaceProfile(uid));
  const [enrolling, setEnrolling] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [cloud, setCloud] = useState(() => isCloudFaceEnabled(uid));
  const [cloudStatus, setCloudStatus] = useState<MyFaceCloudStatus | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const refreshStatus = async () => {
    setOn(!!getFaceProfile(uid));
    setCloud(isCloudFaceEnabled(uid));
    const st = await fetchMyFaceStatus(uid);
    setCloudStatus(st);
    if (st.enabled) setCloud(true);
  };

  useEffect(() => {
    void refreshStatus();
    const onChange = () => {
      setOn(!!getFaceProfile(uid));
      setCloud(isCloudFaceEnabled(uid));
    };
    window.addEventListener(FACE_STATE_EVENT, onChange);
    return () => window.removeEventListener(FACE_STATE_EVENT, onChange);
  }, [uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const setCloudFace = async (v: boolean) => {
    setBusy(true);
    setMsg(null);
    const e = await syncCloudFace(uid, v);
    setBusy(false);
    if (e) setMsg({ ok: false, text: e });
    else {
      setCloud(v);
      void refreshStatus();
    }
  };

  const handleDeleteFaceData = async () => {
    setBusy(true);
    setMsg(null);
    const res = await deleteMyFaceData();
    setBusy(false);
    setConfirmDelete(false);
    setOn(false);
    setCloud(false);
    setCloudStatus((prev) => (prev ? { ...prev, enabled: false, hasPhoto: false } : null));
    setMsg({
      ok: res.ok,
      text: res.ok ? "Đã xoá toàn bộ dữ liệu khuôn mặt và tắt đăng nhập khuôn mặt." : res.error || "Chưa xoá được dữ liệu khuôn mặt.",
    });
  };

  const isAnyEnabled = on || cloud || !!cloudStatus?.enabled;
  const hasPhoto = !!cloudStatus?.hasPhoto;

  return (
    <section className="space-y-3 rounded-2xl border border-[#b2ebe2] bg-[#f0fdfa] p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0f766e]">
          <ScanFace className="h-6 w-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 className="font-black text-[#134e4a]">Đăng nhập bằng khuôn mặt</h3>
          <p className="text-xs leading-relaxed text-slate-600">
            {isAnyEnabled
              ? hasPhoto
                ? "Đang bật (có lưu ảnh mã hoá AES-256-GCM trên đám mây). Bạn có thể xem hoặc xoá bất cứ lúc nào."
                : "Đang bật. Nhìn camera và chớp mắt để mở khoá hoặc đăng nhập nhanh."
              : "Chưa bật. Khi bạn đồng ý, hệ thống chụp 1 ảnh khuôn mặt đã mã hoá để thuận tiện cho lần đăng nhập sau."}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setMsg(null);
            setEnrolling(true);
          }}
          className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0d9488] px-4 text-sm font-black text-white hover:bg-[#0f766e] disabled:opacity-60"
        >
          <Camera className="h-4 w-4" aria-hidden />
          {isAnyEnabled ? "Đăng ký lại khuôn mặt" : "Bật đăng nhập bằng khuôn mặt"}
        </button>

        {isAnyEnabled && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setPrivacyOpen(true)}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[#b2ebe2] bg-white px-4 text-sm font-bold text-[#0f766e] hover:bg-[#e6f6f3] disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden />
            Xem và xoá dữ liệu khuôn mặt của tôi
          </button>
        )}
      </div>

      {on && (
        <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl bg-white px-3 py-2">
          <span className="text-sm font-bold text-[#134e4a]">Đăng nhập bằng khuôn mặt trên máy khác</span>
          <input
            type="checkbox"
            role="switch"
            checked={cloud}
            disabled={busy}
            onChange={(e) => void setCloudFace(e.target.checked)}
            className="h-6 w-6 shrink-0 accent-[#0d9488]"
          />
        </label>
      )}

      {isAnyEnabled && (
        <div className="pt-1">
          {!confirmDelete ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmDelete(true)}
              className="flex min-h-[42px] items-center gap-2 rounded-xl border border-rose-200 bg-white px-3.5 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              Xoá dữ liệu khuôn mặt
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3">
              <p className="w-full text-xs font-bold text-rose-900">
                Xoá ngay ảnh mã hoá trên Firebase Storage và tắt đăng nhập khuôn mặt?
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmDelete(false)}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700"
              >
                Huỷ
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDeleteFaceData()}
                className="flex min-h-[38px] items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-black text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Trash2 className="h-3.5 w-3.5" aria-hidden />}
                Xác nhận xoá ngay
              </button>
            </div>
          )}
        </div>
      )}

      {msg && (
        <p role="alert" className={`rounded-xl p-2.5 text-sm font-bold ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
          {msg.text}
        </p>
      )}

      {enrolling && (
        <FaceEnrollDialog
          uid={uid}
          name={name}
          syncCloudPhoto
          onClose={(saved) => {
            setEnrolling(false);
            if (saved) void refreshStatus();
          }}
        />
      )}

      {privacyOpen && (
        <FaceDataPrivacyModal
          uid={uid}
          status={cloudStatus}
          onClose={() => setPrivacyOpen(false)}
          onDeleted={() => {
            setOn(false);
            setCloud(false);
            setCloudStatus((prev) => (prev ? { ...prev, enabled: false, hasPhoto: false } : null));
            setMsg({ ok: true, text: "Đã xoá toàn bộ dữ liệu khuôn mặt của bạn." });
          }}
        />
      )}
    </section>
  );
}

const LOGIN_FRAMES = 12;

/** Sign-in screen: look at the camera and blink; the server finds which student this is. */
export function FaceLoginDialog({ onClose }: { onClose: () => void }) {
  const frames = useRef<number[][]>([]);
  const blinked = useRef(false);
  const [lockedMs, setLockedMs] = useState<number>(() => getLocalFaceLockoutRemainingMs());
  const locked = lockedMs > 0;
  const [scanning, setScanning] = useState(() => !isLocalFaceLocked());
  const [msg, setMsg] = useState("Nhìn thẳng vào camera rồi chớp mắt một cái");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!locked) return;
    setScanning(false);
    const t = window.setInterval(() => {
      const rem = getLocalFaceLockoutRemainingMs();
      setLockedMs(rem);
      if (rem <= 0) {
        setErr("");
        setMsg("Nhìn thẳng vào camera rồi chớp mắt một cái");
      }
    }, 1000);
    return () => window.clearInterval(t);
  }, [locked]);

  const send = async (list: number[][]) => {
    setMsg("Đang tìm tài khoản của bạn…");
    try {
      const { status, data } = await postJson("/api/face/login", { frames: list });
      if (data.success && data.token) {
        clearLocalFaceLockout();
        setOk(true);
        setMsg(`Chào ${data.name || "bạn"}!`);
        await signInWithCustomToken(auth, data.token);
        return onClose();
      }
      if (status === 423 || data.error === "locked") {
        const until = data.lockedUntil || Date.now() + (data.retryAfterSec || 900) * 1000;
        applyServerFaceLockout(until);
        setLockedMs(Math.max(1000, until - Date.now()));
        setScanning(false);
        return;
      }
      if (data.error === "no-match") {
        const fail = recordLocalFaceFailure();
        if (fail.locked) {
          setLockedMs(getLocalFaceLockoutRemainingMs());
          setScanning(false);
          return;
        }
        const left = typeof data.attemptsRemaining === "number" ? data.attemptsRemaining : fail.attemptsRemaining;
        setErr(`Chưa nhận ra bạn (còn ${left} lần thử trước khi khoá 15 phút). Bạn nhìn thẳng, đủ sáng rồi thử lại, hoặc đăng nhập bằng Google / mật khẩu.`);
        return;
      }
      setErr(serverErr(status, data.error));
    } catch {
      setErr(serverErr(0));
    }
  };

  const { videoRef, state, error } = useFaceCamera(scanning && !locked, (f) => {
    if (!f.face) return setMsg("Chưa thấy khuôn mặt, bạn đưa mặt vào giữa khung nhé");
    if (f.framing) return setMsg(f.framing);
    if (!f.vec) return setMsg("Bạn quay mặt thẳng vào camera nhé");
    if (f.blink) blinked.current = true;
    else if (frames.current.length < LOGIN_FRAMES) frames.current.push(f.vec); // open-eye frames only
    if (frames.current.length >= LOGIN_FRAMES && blinked.current) {
      setScanning(false);
      void send(frames.current);
    } else setMsg(frames.current.length >= LOGIN_FRAMES ? "Chớp mắt một cái để vào" : "Giữ yên một chút…");
  });

  const retry = () => {
    if (isLocalFaceLocked()) {
      setLockedMs(getLocalFaceLockoutRemainingMs());
      return;
    }
    frames.current = [];
    blinked.current = false;
    setErr("");
    setMsg("Nhìn thẳng vào camera rồi chớp mắt một cái");
    setScanning(false);
    setTimeout(() => setScanning(true), 50); // restarts the camera too
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="face-login-title" className="fixed inset-0 z-[400] flex items-center justify-center bg-slate-950/55 p-4">
      <div className="w-full max-w-sm space-y-4 rounded-3xl border-2 border-[#b2ebe2] bg-white p-6 text-center shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="face-login-title" className="flex items-center gap-2 font-display text-xl font-black text-[#134e4a]">
            <ScanFace className="h-5 w-5" aria-hidden /> Đăng nhập bằng khuôn mặt
          </h2>
          <button type="button" onClick={onClose} aria-label="Đóng" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#f0fdfa]">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {locked ? (
          <div role="alert" className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <Lock className="mx-auto h-8 w-8 text-rose-600" aria-hidden />
            <p className="font-bold">
              Bạn đã sai liên tiếp 5 lần. Đăng nhập bằng khuôn mặt tạm khoá trong {formatLockoutRemaining(lockedMs)}.
            </p>
            <p className="text-xs text-rose-800">Vui lòng dùng tài khoản Google / mật khẩu để đăng nhập.</p>
            <button type="button" onClick={onClose} className="ss-btn-grad min-h-[48px] w-full rounded-2xl font-black text-white">
              Đăng nhập bằng Google / mật khẩu
            </button>
          </div>
        ) : state === "error" ? (
          <p role="alert" className="rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-800">{error}</p>
        ) : (
          <>
            <CameraView videoRef={videoRef} ok={ok} />
            {err ? (
              <p role="alert" className="rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-800">{err}</p>
            ) : (
              <p role="status" aria-live="polite" className="min-h-[2.5rem] text-sm font-bold text-[#0f766e]">
                {state === "loading" ? "Đang bật camera…" : msg}
              </p>
            )}
          </>
        )}
        {!locked && (err || state === "error") && (
          <button type="button" onClick={retry} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#b2ebe2] font-black text-[#0f766e]">
            <RefreshCw className="h-5 w-5" aria-hidden /> Thử lại
          </button>
        )}
      </div>
    </div>
  );
}
