// UI for "Mở khoá bằng khuôn mặt" (logic and privacy notes in src/lib/faceUnlock.ts).
import { useEffect, useRef, useState } from "react";
import { Camera, Check, LogOut, RefreshCw, ScanFace, X } from "lucide-react";
import { WhaleMascot } from "./CustomMascots";
import { buildProfile, FACE_PASS, faceSimilarity, faceVector, framingHint, poseHint, getFaceProfile, isBlink, loadFaceLandmarker, saveFaceProfile } from "../lib/faceUnlock";
import { signInWithCustomToken } from "firebase/auth";
import { auth } from "../firebase";
import { apiUrl } from "../lib/apiBase";

// "Đăng nhập bằng khuôn mặt trên máy khác" (server side: src/server/faceLogin.ts)
const CLOUD_KEY = "smartstudy_face_cloud";
const cloudOn = (uid: string) => {
  try {
    return localStorage.getItem(CLOUD_KEY) === uid;
  } catch {
    return false;
  }
};
const postJson = (path: string, body: unknown) =>
  fetch(apiUrl(path), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(async (r) => ({
    status: r.status,
    data: (await r.json().catch(() => ({}))) as { success?: boolean; error?: string; token?: string; name?: string },
  }));
const serverErr = (status: number, error?: string) =>
  status === 503 || error === "not-configured"
    ? "Máy chủ chưa bật đăng nhập bằng khuôn mặt."
    : status === 429
      ? "Thử nhiều lần quá, bạn đợi một phút rồi thử lại nhé."
      : "Chưa kết nối được máy chủ, bạn thử lại nhé.";

/** Send (or remove) this student's face numbers so any device can sign them in by face. */
async function syncCloudFace(uid: string, on: boolean): Promise<string | null> {
  const user = auth.currentUser;
  const prof = getFaceProfile(uid);
  if (!user || user.uid !== uid || (on && !prof)) return "Bạn đăng nhập và ghi nhớ khuôn mặt trước nhé.";
  try {
    const idToken = await user.getIdToken();
    const { status, data } = await postJson(
      "/api/face/enroll",
      on ? { idToken, template: prof!.template, thr: prof!.thr, name: prof!.name } : { idToken, off: true },
    );
    if (!data.success) return serverErr(status, data.error);
    try {
      if (on) localStorage.setItem(CLOUD_KEY, uid);
      else localStorage.removeItem(CLOUD_KEY);
    } catch {}
    return null;
  } catch {
    return serverErr(0);
  }
}

type Frame = { vec: number[] | null; face: boolean; blink: boolean; framing: string | null; dark: boolean };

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
    Promise.all([loadFaceLandmarker(), navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 } })])
      .then(async ([lm, s]) => {
        stream = s;
        const v = videoRef.current;
        if (stopped || !v) return;
        v.srcObject = s;
        await v.play().catch(() => {});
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
            });
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      })
      .catch((e: Error) => {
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

/** Remembers the signed-in student's face on this device. */
export function FaceEnrollDialog({ uid, name, onClose }: { uid: string; name: string; onClose: (saved: boolean) => void }) {
  const frames = useRef<number[][]>([]);
  const [count, setCount] = useState(0);
  const [hint, setHint] = useState("Nhìn thẳng vào camera");
  const [done, setDone] = useState(false);
  const { videoRef, state, error } = useFaceCamera(!done, (f) => {
    if (frames.current.length >= ENROLL_FRAMES) return;
    if (!f.face) return setHint("Chưa thấy khuôn mặt, bạn đưa mặt vào giữa khung nhé");
    if (f.framing) return setHint(f.framing);
    if (!f.vec) return setHint("Bạn quay mặt thẳng vào camera nhé");
    setHint("Giữ yên một chút…");
    frames.current.push(f.vec);
    setCount(frames.current.length);
    if (frames.current.length === ENROLL_FRAMES) {
      saveFaceProfile(buildProfile(uid, name, frames.current));
      setDone(true);
    }
  });

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="face-enroll-title" className="fixed inset-0 z-[400] flex items-center justify-center bg-slate-950/55 p-4">
      <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 text-center shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="face-enroll-title" className="font-display text-xl font-black text-[#134e4a]">Ghi nhớ khuôn mặt</h2>
          <button type="button" onClick={() => onClose(done)} aria-label="Đóng" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#f0fdfa]">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {done ? (
          <>
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100">
              <Check className="h-12 w-12 text-emerald-600" aria-hidden />
            </div>
            <p className="font-bold text-[#0f766e]">Xong rồi! Lần sau bấm “Đăng xuất” app chỉ khoá lại, bạn nhìn camera và chớp mắt là vào học.</p>
            <button type="button" onClick={() => onClose(true)} className="ss-btn-grad min-h-[48px] w-full rounded-2xl font-black text-white">
              Đóng
            </button>
          </>
        ) : state === "error" ? (
          <p role="alert" className="rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-800">{error}</p>
        ) : (
          <>
            <CameraView videoRef={videoRef} ok={count > 0} />
            <div className="h-2.5 overflow-hidden rounded-full bg-[#ccfbf1]" aria-hidden>
              <div className="h-full rounded-full bg-[#0d9488] transition-all" style={{ width: `${(count / ENROLL_FRAMES) * 100}%` }} />
            </div>
            <p role="status" className="text-sm font-bold text-[#0f766e]">{state === "loading" ? "Đang bật camera…" : hint}</p>
            <p className="text-xs text-slate-600">Chỉ lưu số đo hình dạng khuôn mặt trên máy này, không lưu ảnh và không gửi đi đâu.</p>
          </>
        )}
      </div>
    </div>
  );
}

/** Full-screen lock shown after "Đăng xuất" when the face is remembered: look + blink to come back in. */
export function FaceLockScreen({ onUnlock, onSwitchAccount, fullName }: { onUnlock: () => void; onSwitchAccount: () => void; fullName?: string | null }) {
  const profile = getFaceProfile();
  // older profiles saved only the last word of the name: greet with the account's full name
  const who = fullName?.trim() || profile?.name || "bạn";
  const [scanning, setScanning] = useState(true);
  const recent = useRef<boolean[]>([]);
  const blinked = useRef(false);
  const [msg, setMsg] = useState("Nhìn thẳng vào camera rồi chớp mắt một cái");
  const [matched, setMatched] = useState(false);
  const startedAt = useRef(Date.now());
  const tipAt = useRef(0);

  const { videoRef, state, error } = useFaceCamera(scanning && !!profile, (f) => {
    if (!profile) return;
    // the tip changes at most every 0.8 s so it can be read; the match score itself is never shown
    const tip = (t: string) => {
      if (Date.now() - tipAt.current < 800) return;
      tipAt.current = Date.now();
      setMsg(t);
    };
    if (!f.face) return tip(f.dark ? "Chỗ bạn hơi tối, bạn bật thêm đèn hoặc quay mặt về phía đèn nhé" : "Chưa thấy khuôn mặt, bạn đưa mặt vào giữa khung nhé");
    if (f.framing) return tip(f.framing);
    if (!f.vec) return tip("Bạn quay mặt nhìn thẳng vào camera nhé");
    const sim = faceSimilarity(f.vec, profile);
    const ok = sim >= FACE_PASS;
    recent.current = [...recent.current.slice(-11), ok];
    if (f.blink) blinked.current = true; // a blinking frame's shape is off, so it need not match itself
    const known = recent.current.filter(Boolean).length >= 6;
    setMatched(known);
    if (known && blinked.current) {
      setScanning(false);
      setMsg(`Chào ${who}!`);
      setTimeout(onUnlock, 500);
    } else if (known) setMsg("Nhận ra bạn rồi! Chớp mắt một cái để vào");
    else if (!ok) tip(poseHint(f.vec, profile.template) ?? (f.dark ? "Chỗ bạn hơi tối, bạn bật thêm đèn hoặc quay mặt về phía đèn nhé" : Date.now() - startedAt.current > 10000 ? "Chưa nhận ra bạn. Bạn giữ mặt như lúc đăng ký: nhìn thẳng, không che mặt, rồi giữ yên nhé" : "Bạn giữ yên mặt, nhìn thẳng vào camera nhé"));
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
        {state === "error" ? (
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
        {state === "error" && (
          <button
            type="button"
            onClick={() => {
              startedAt.current = Date.now();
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
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-[#0f766e] hover:bg-[#f0fdfa]"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          Đăng nhập tài khoản khác
        </button>
      </div>
    </div>
  );
}

/** Settings card: turn face unlock on (remember the face) or off. */
export function FaceUnlockSetting({ uid, name }: { uid: string; name: string }) {
  const [on, setOn] = useState(() => !!getFaceProfile(uid));
  const [enrolling, setEnrolling] = useState(false);
  const [cloud, setCloud] = useState(() => cloudOn(uid));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const setCloudFace = async (v: boolean) => {
    setBusy(true);
    setErr("");
    const e = await syncCloudFace(uid, v);
    setBusy(false);
    if (e) setErr(e);
    else setCloud(v);
  };
  return (
    <section className="space-y-3 rounded-2xl border border-[#b2ebe2] bg-[#f0fdfa] p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0f766e]">
          <ScanFace className="h-6 w-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 className="font-black text-[#134e4a]">Mở khoá bằng khuôn mặt</h3>
          <p className="text-xs leading-relaxed text-slate-600">
            {on
              ? "Đang bật. Bấm “Đăng xuất” thì app chỉ khoá lại; nhìn camera và chớp mắt để vào học."
              : "Máy ghi nhớ khuôn mặt bạn (chỉ trên máy này). Lần sau không cần đăng nhập Google, chỉ cần nhìn camera."}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setEnrolling(true)}
          className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0d9488] px-4 text-sm font-black text-white hover:bg-[#0f766e]"
        >
          <Camera className="h-4 w-4" aria-hidden />
          {on ? "Ghi nhớ lại" : "Bật và ghi nhớ khuôn mặt"}
        </button>
        {on && (
          <button
            type="button"
            onClick={() => {
              if (cloud) void setCloudFace(false);
              saveFaceProfile(null);
              setOn(false);
            }}
            className="min-h-[44px] rounded-xl border-2 border-[#b2ebe2] bg-white px-4 text-sm font-bold text-[#0f766e]"
          >
            Tắt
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
      {err && <p role="alert" className="rounded-xl bg-rose-50 p-2.5 text-sm font-bold text-rose-800">{err}</p>}
      {enrolling && (
        <FaceEnrollDialog
          uid={uid}
          name={name}
          onClose={(saved) => {
            setEnrolling(false);
            if (saved) setOn(true);
            if (saved && cloud) void setCloudFace(true); // new face numbers replace the old ones on the server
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
  const [scanning, setScanning] = useState(true);
  const [msg, setMsg] = useState("Nhìn thẳng vào camera rồi chớp mắt một cái");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState(false);

  const send = async (list: number[][]) => {
    setMsg("Đang tìm tài khoản của bạn…");
    try {
      const { status, data } = await postJson("/api/face/login", { frames: list });
      if (data.success && data.token) {
        setOk(true);
        setMsg(`Chào ${data.name || "bạn"}!`);
        await signInWithCustomToken(auth, data.token);
        return onClose();
      }
      setErr(data.error === "no-match" ? "Chưa nhận ra bạn. Bạn nhìn thẳng, đủ sáng rồi thử lại, hoặc đăng nhập bằng mã PIN." : serverErr(status, data.error));
    } catch {
      setErr(serverErr(0));
    }
  };

  const { videoRef, state, error } = useFaceCamera(scanning, (f) => {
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
    frames.current = [];
    blinked.current = false;
    setErr("");
    setMsg("Nhìn thẳng vào camera rồi chớp mắt một cái");
    setScanning(false);
    setTimeout(() => setScanning(true), 50); // restarts the camera too
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="face-login-title" className="fixed inset-0 z-[400] flex items-center justify-center bg-slate-950/55 p-4">
      <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 text-center shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="face-login-title" className="flex items-center gap-2 font-display text-xl font-black text-[#134e4a]">
            <ScanFace className="h-5 w-5" aria-hidden /> Đăng nhập bằng khuôn mặt
          </h2>
          <button type="button" onClick={onClose} aria-label="Đóng" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#f0fdfa]">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {state === "error" ? (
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
        {(err || state === "error") && (
          <button type="button" onClick={retry} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#b2ebe2] font-black text-[#0f766e]">
            <RefreshCw className="h-5 w-5" aria-hidden /> Thử lại
          </button>
        )}
      </div>
    </div>
  );
}
