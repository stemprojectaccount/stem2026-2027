import React, { useState } from "react";
import { Accessibility, ArrowLeft, ArrowRight, RefreshCw, AlertCircle, User as UserIcon, ShieldCheck, Globe, X, Check, Captions, Vibrate, Mic, Hand, HandMetal, BookOpen, ListChecks, Languages, Gamepad2 } from "lucide-react";
import { BrandLogo } from "./CustomMascots";
import { SupportAskDialog } from "./support/SupportFirstRun";
import { isSupportActive, setSupportProfile, useSupportProfile, type SupportProfile } from "../lib/support/profile";
import { isDesktopApp, isNativeMobileApp } from "../firebase";
import { authErrorMessage, isUserCancelled } from "../lib/authErrorMessage";

interface FullScreenAuthPortalProps {
  onLoginWithGoogle: (options?: { forceRedirect?: boolean }) => Promise<any>;
  onContinueAsGuest: () => void;
  selectedGrade: string;
  onSelectGrade: (grade: string) => void;
  authLoading: boolean;
  selectedAvatarIdx?: number;
}

const GRADES = ["Lớp 6", "Lớp 7", "Lớp 8", "Lớp 9"];


type Mode = "standard" | "support";
const MODE_KEY = "smartstudy_learning_mode";

// What the support mode turns on (hearing: see instead of hear; movement: speak instead of tap, no clock).
// Standard mode turns these back off; the voice assistant stays as the student set it.
const SUPPORT_ON: Partial<SupportProfile> = { visualFeedback: true, vibration: true, timeMode: "off", voiceAssistant: true };
const SUPPORT_OFF: Partial<SupportProfile> = { visualFeedback: false, vibration: false, timeMode: "normal", handSigns: false };

const SUPPORT_SWITCHES: { key: keyof SupportProfile; on: SupportProfile[keyof SupportProfile]; off: SupportProfile[keyof SupportProfile]; icon: React.ComponentType<{ className?: string }>; label: string; hint: string }[] = [
  { key: "handSigns", on: true, off: false, icon: HandMetal, label: "Ký hiệu tay", hint: "Giơ ngón tay trước camera để chọn đáp án, nói thay em" },
  { key: "visualFeedback", on: true, off: false, icon: Captions, label: "Nhìn thay nghe", hint: "Báo đúng, sai, hết giờ bằng hình và chữ" },
  { key: "vibration", on: true, off: false, icon: Vibrate, label: "Rung báo", hint: "Điện thoại rung khi có thông báo" },
  { key: "voiceAssistant", on: true, off: false, icon: Mic, label: "Nói thay bấm", hint: "Gọi “Này SmartStudy” rồi nói điều em cần" },
  { key: "timeMode", on: "off", off: "normal", icon: Hand, label: "Không vội", hint: "Bỏ đồng hồ đếm giờ khi làm bài" },
];
const STANDARD_FEATURES = [
  { icon: BookOpen, label: "Bài học" },
  { icon: ListChecks, label: "Luyện đề" },
  { icon: Languages, label: "Từ điển" },
  { icon: Gamepad2, label: "Trò chơi ôn tập" },
];
const HAND_SIGNS = ["☝️", "✌️", "👍", "✋", "🤟"]; // shown on the cards so the camera signs stand out

/** One of the two cards of the first step (the student's mock-up: title, what it gives, one button). */
function ModeCard({ mode, onPick, picked }: { mode: Mode; onPick: (m: Mode) => void; picked: boolean }) {
  const support = mode === "support";
  const chips = support ? SUPPORT_SWITCHES : STANDARD_FEATURES;
  // The card is a div (click anywhere) with a real button inside for keyboard and screen readers: a whole
  // card made of one <button> lost its stretch layout in the desktop app's older Chromium.
  return (
    <div
      onClick={() => onPick(mode)}
      className={`group flex w-full cursor-pointer flex-col items-center rounded-3xl border-2 bg-white p-6 text-center shadow-md transition hover:-translate-y-0.5 hover:shadow-lg sm:p-8 ${
        picked || support ? "border-[#0d9488]" : "border-[#b2ebe2]"
      } ${picked ? "ring-2 ring-[#5eead4] ring-offset-2 ring-offset-[#f0fdfa]" : ""}`}
    >
      <h2 className="font-display text-xl font-black uppercase leading-tight text-[#134e4a] sm:text-2xl">{support ? "Chế độ hỗ trợ" : "Chế độ tiêu chuẩn"}</h2>
      <p className="mt-1 text-sm font-semibold text-slate-600">{support ? "Khiếm thính · Khó vận động" : "Học như bình thường"}</p>

      <ul aria-hidden className="my-6 flex w-full flex-1 flex-wrap content-center justify-center gap-2 rounded-2xl bg-[#f0fdfa] p-5 sm:my-8 sm:min-h-[148px]">
        {chips.map(({ icon: Icon, label }) => (
          <li
            key={label}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold ${
              label === "Ký hiệu tay" ? "border border-[#f59e0b] bg-[#fbbf24] text-[#422006]" : "border border-[#ccfbf1] bg-white text-[#134e4a]"
            }`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${label === "Ký hiệu tay" ? "text-[#422006]" : "text-[#0f766e]"}`} />
            {label}
          </li>
        ))}
      </ul>

      <button
        type="button"
        className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-6 text-base font-black text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#fbbf24] ${support ? "bg-[#0f766e] group-hover:bg-[#115e59]" : "ss-btn-grad"}`}
      >
        {support ? "Vào chế độ hỗ trợ" : "Vào chế độ tiêu chuẩn"}
        <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
      </button>
    </div>
  );
}


export default function FullScreenAuthPortal({
  onLoginWithGoogle,
  onContinueAsGuest,
  selectedGrade,
  onSelectGrade,
  authLoading,
  selectedAvatarIdx = 0
}: FullScreenAuthPortalProps) {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [mode, setMode] = useState<Mode | null>(null);
  const lastMode = (() => {
    try {
      return localStorage.getItem(MODE_KEY) as Mode | null;
    } catch {
      return null;
    }
  })();
  const pickMode = (m: Mode) => {
    setSupportProfile(m === "support" ? SUPPORT_ON : SUPPORT_OFF);
    try {
      localStorage.setItem(MODE_KEY, m);
      localStorage.setItem("smartstudy_support_asked_v1", String(Date.now())); // the mode answers the old "Em cần hỗ trợ gì?" question
    } catch {
      // storage blocked: the choice still applies for this visit
    }
    setMode(m);
  };
  const profile = useSupportProfile(); // re-render when help is turned on, so the button shows it
  const helpOn = isSupportActive();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showRedirectOption, setShowRedirectOption] = useState<boolean>(() => {
    return typeof window !== "undefined" && (
      /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth < 768
    );
  });

  const handleGoogleLogin = async (forceRedirect = false) => {
    try {
      setIsLoggingIn(true);
      setErrorMessage(null);
      await onLoginWithGoogle({ forceRedirect });
    } catch (err: any) {
      console.error("Lỗi đăng nhập:", err);
      const code = err?.code || "";
      const inApp = isNativeMobileApp() || isDesktopApp();
      if (inApp && isUserCancelled(code, err?.message || "")) {
        // Backing out of the Google account picker is not an error
        setErrorMessage(null);
      } else {
        setErrorMessage(authErrorMessage(code));
      }
      // "Chuyển trang" (redirect) only works in a real browser, never inside the apps
      setShowRedirectOption(
        !inApp &&
          ["auth/popup-blocked", "auth/popup-closed-by-user", "auth/operation-not-supported-in-this-environment", "auth/internal-error"].includes(code)
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="auth-portal desktop-safe-top fixed inset-0 z-[120] flex flex-col justify-between overflow-y-auto bg-[#f0fdfa] font-sans">

      <header className="relative z-10 flex w-full shrink-0 items-center justify-between gap-2 border-b border-[#ccfbf1] bg-white px-4 py-2.5 sm:px-8">
        <BrandLogo size={36} tagline={false} />
        <button
          type="button"
          onClick={onContinueAsGuest}
          aria-label="Đóng, vào học dạng Khách"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-bold text-slate-700 hover:bg-[#f0fdfa]"
        >
          <X className="h-5 w-5" aria-hidden />
          <span className="hidden sm:inline">Đóng</span>
        </button>
      </header>

      {mode === null ? (
      /* Step 1: pick the interface first, so a student who needs help gets it before any sign-in */
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-8 px-4 py-8 sm:gap-10 sm:px-8 sm:py-12">
        <h1 className="text-center font-display text-2xl font-black text-[#0f766e] sm:text-4xl">Chọn chế độ học tập của em</h1>
        <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-8">
          <ModeCard mode="standard" onPick={pickMode} picked={lastMode === "standard"} />
          <ModeCard mode="support" onPick={pickMode} picked={lastMode === "support"} />
        </div>
      </main>
      ) : (
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-4 sm:px-6 sm:py-8">
        <div className="flex w-full justify-center">
          <div className="flex w-full justify-center">
            <div className={`relative w-full max-w-md space-y-5 overflow-hidden rounded-3xl border-2 bg-white p-5 shadow-xl sm:p-8 ${mode === "support" ? "border-[#0f766e]/60" : "border-[#b2ebe2]"}`}>
              <div className={`absolute left-0 right-0 top-0 h-2 ${mode === "support" ? "bg-[#0f766e]" : "ss-grad-brand"}`} aria-hidden />

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setMode(null)}
                  className="flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-sm font-bold text-[#0f766e] hover:bg-[#f0fdfa]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden />
                  Đổi chế độ
                </button>
                <h2 className="flex-1 pr-16 text-center font-display text-2xl font-black text-[#134e4a]">Vào học</h2>
              </div>
              <p className={`-mt-3 text-center text-sm font-black ${mode === "support" ? "text-[#134e4a]" : "text-[#0f766e]"}`}>
                {mode === "support" ? "Chế độ hỗ trợ: khiếm thính, khó vận động" : "Chế độ tiêu chuẩn"}
              </p>

              {mode === "support" ? (
                <ul aria-label="Hỗ trợ đang bật" className="space-y-2">
                  {SUPPORT_SWITCHES.map(({ key, on, off, icon: Icon, label, hint }) => {
                    const isOn = profile[key] === on;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isOn}
                          onClick={() => setSupportProfile({ [key]: isOn ? off : on })}
                          className={`flex min-h-[52px] w-full items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left transition ${isOn ? "border-[#0f766e] bg-[#e6f6f3]" : "border-[#b2ebe2] bg-white"} ${key === "handSigns" ? "ring-2 ring-[#5eead4] ring-offset-1" : ""}`}
                        >
                          <Icon className="h-6 w-6 shrink-0 text-[#0f766e]" aria-hidden />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-black text-[#134e4a]">{label}</span>
                            <span className="block text-xs text-slate-600">{hint}</span>
                            {key === "handSigns" && <span aria-hidden className="mt-1 flex gap-1 text-lg leading-none">{HAND_SIGNS.map((e) => <span key={e}>{e}</span>)}</span>}
                          </span>
                          <span aria-hidden className={`relative h-6 w-11 shrink-0 rounded-full transition ${isOn ? "bg-[#0f766e]" : "bg-slate-300"}`}>
                            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${isOn ? "left-[22px]" : "left-0.5"}`} />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
              /* Help before signing in: a student who needs help should not have to get through sign-in first */
              <button
                type="button"
                onClick={() => setAskOpen(true)}
                className={`flex min-h-[56px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left transition ${
                  helpOn ? "border-[#0f766e] bg-[#e6f6f3]" : "border-dashed border-[#0f766e]/60 bg-white hover:bg-[#f0faf8]"
                }`}
              >
                <Accessibility className="h-7 w-7 shrink-0 text-[#0f766e]" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-black text-[#134e4a]">{helpOn ? "Đang bật hỗ trợ" : "Em cần hỗ trợ khi học?"}</span>
                  <span className="block text-sm text-slate-600">{helpOn ? "Bấm để xem hoặc đổi" : "Báo bằng hình, nói thay bấm, không vội…"}</span>
                </span>
                {helpOn && <Check className="h-5 w-5 shrink-0 text-[#0f766e]" aria-hidden />}
              </button>
              )}

              <div role="group" aria-labelledby="auth-grade-label" className="space-y-2">
                <p id="auth-grade-label" className="text-sm font-black text-[#134e4a]">
                  Em học lớp mấy?
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {GRADES.map((g) => {
                    const on = selectedGrade === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        aria-pressed={on}
                        onClick={() => onSelectGrade(g)}
                        className={`min-h-[48px] rounded-xl border-2 px-1 text-sm font-black transition ${
                          on ? "border-[#0f766e] bg-[#0f766e] text-white" : "border-[#b2ebe2] bg-[#f0fdfa] text-[#134e4a] hover:border-[#0d9488]"
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              {errorMessage && (
                <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleGoogleLogin(false)}
                  disabled={isLoggingIn || authLoading}
                  className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-2xl border-2 border-slate-300 bg-white px-4 py-3 font-display text-base font-black text-slate-900 shadow-sm transition hover:border-[#0d9488] disabled:opacity-60"
                >
                  {isLoggingIn || authLoading ? (
                    <>
                      <RefreshCw className="h-5 w-5 shrink-0 animate-spin text-[#0f766e]" aria-hidden />
                      <span>{isLoggingIn && isDesktopApp() ? "Đang chờ đăng nhập trong trình duyệt..." : "Đang đăng nhập..."}</span>
                    </>
                  ) : (
                    <>
                      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" aria-hidden className="h-5 w-5" />
                      <span>Đăng nhập bằng Google</span>
                    </>
                  )}
                </button>

                {isLoggingIn && isDesktopApp() && (
                  <p role="status" className="text-center text-sm text-slate-600">
                    Trình duyệt trên máy đã mở trang đăng nhập Google. Đăng nhập xong, quay lại cửa sổ này.
                  </p>
                )}

                {showRedirectOption && (
                  <button
                    type="button"
                    onClick={() => handleGoogleLogin(true)}
                    disabled={isLoggingIn || authLoading}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900 hover:bg-amber-100"
                  >
                    <Globe className="h-4 w-4 shrink-0 text-amber-700" aria-hidden />
                    <span>Đăng nhập bằng cách chuyển trang</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onContinueAsGuest}
                  className="ss-btn-grad flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-base font-black text-white"
                >
                  <UserIcon className="h-5 w-5 shrink-0" aria-hidden />
                  <span>Vào học dạng Khách</span>
                  <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
                </button>
              </div>

              <p className="flex items-center justify-center gap-1.5 border-t border-[#ccfbf1] pt-3 text-center text-sm font-semibold text-slate-600">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#0f766e]" aria-hidden />
                Không cần nhớ mật khẩu · Miễn phí
              </p>
            </div>
          </div>
        </div>
      </main>
      )}

      <footer className="relative z-10 px-4 py-4 text-center text-xs font-medium text-slate-600 sm:text-sm">© 2026 SmartStudy · Dành cho học sinh THCS</footer>

      {askOpen && <SupportAskDialog onClose={() => setAskOpen(false)} />}
    </div>
  );
}
