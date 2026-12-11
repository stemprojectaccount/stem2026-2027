import React, { Suspense, lazy, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RefreshCw, AlertCircle, WifiOff, ShieldCheck, Globe, Check, Captions, Vibrate, Mic, TimerOff, Ear, Hand, Settings, BookOpen, ListChecks, Languages, Gamepad2, KeyRound, ScanFace } from "lucide-react";
import { BrandLogo, WhaleMascot } from "./CustomMascots";
import LiftCard from "./LiftCard";
import { SupportAskDialog } from "./support/SupportFirstRun";
import { PinLoginDialog } from "./PinLogin";
import { FaceLoginDialog } from "./FaceUnlock";
import { isSupportActive, setSupportNeed, setSupportProfile, useSupportProfile, type SupportNeed, type SupportProfile } from "../lib/support/profile";
import { canUseRedirectSignIn, isDesktopApp, isNativeMobileApp } from "../firebase";
import { authErrorMessage, isUserCancelled } from "../lib/authErrorMessage";
import { getLoginRole, setLoginRole, type LoginRole } from "../lib/familyLink";

// three.js stays in its own chunk
const PortalScene3D = lazy(() => import("./portal/PortalScene3D").catch(() => ({ default: () => null }))); // chunk failed: no scene, portal still works

interface FullScreenAuthPortalProps {
  onLoginWithGoogle: (options?: { forceRedirect?: boolean }) => Promise<any>;
  selectedGrade: string;
  onSelectGrade: (grade: string) => void;
  authLoading: boolean;
  selectedAvatarIdx?: number;
  onContinueAsGuest?: () => void;
}


type Mode = "standard" | "support";
const MODE_KEY = "smartstudy_learning_mode";
const SEEN_KEY = "smartstudy_login_seen_v1";

// Support mode asks for one difficulty and turns on only that help (NEED_PATCH in profile.ts).
// Standard mode turns the help back off, including the voice assistant (off by default).
const SUPPORT_OFF: Partial<SupportProfile> = { visualFeedback: false, vibration: false, timeMode: "normal", voiceAssistant: false };
const NEEDS: { id: SupportNeed; icon: React.ComponentType<{ className?: string }>; label: string; hint: string; keys: (keyof SupportProfile)[] }[] = [
  { id: "hearing", icon: Ear, label: "Khó nghe", hint: "Báo bằng hình, chữ và rung thay cho âm thanh", keys: ["visualFeedback", "vibration"] },
  { id: "motor", icon: Hand, label: "Khó vận động", hint: "Nói thay cho bấm, làm bài không tính giờ", keys: ["voiceAssistant", "timeMode"] },
];

const SUPPORT_SWITCHES: { key: keyof SupportProfile; on: SupportProfile[keyof SupportProfile]; off: SupportProfile[keyof SupportProfile]; icon: React.ComponentType<{ className?: string }>; label: string; hint: string }[] = [
  { key: "visualFeedback", on: true, off: false, icon: Captions, label: "Báo bằng hình", hint: "Báo đúng, sai, hết giờ bằng hình và chữ" },
  { key: "vibration", on: true, off: false, icon: Vibrate, label: "Rung thông báo", hint: "Điện thoại rung khi có thông báo" },
  { key: "voiceAssistant", on: true, off: false, icon: Mic, label: "Ra lệnh bằng giọng", hint: "Gọi “Này SmartStudy” rồi nói điều bạn cần" },
  { key: "timeMode", on: "off", off: "normal", icon: TimerOff, label: "Không tính giờ", hint: "Bỏ đồng hồ đếm giờ khi làm bài" },
];
const STANDARD_FEATURES = [
  { icon: BookOpen, label: "Bài học" },
  { icon: ListChecks, label: "Luyện đề" },
  { icon: Languages, label: "Từ điển" },
  { icon: Gamepad2, label: "Trò chơi ôn tập" },
];

// Feature rows on the mode cards: white icon bubble on mint (Task 17: one tint from the app palette)
const ROW_TINTS = ["ss-row-mint"];

// Help symbols floating around the support whale (hearing, vibration, voice, sign); no wheelchair sign by request
const WHALE_BADGES = [
  { icon: Ear, pos: "right-0 top-0 lg:right-1 lg:top-1.5", tint: "bg-[#f0fdfa] text-[#0f766e]" },
  { icon: Mic, pos: "left-0 bottom-2 lg:bottom-4", tint: "bg-[#fffbeb] text-[#b45309]" },
  { icon: Vibrate, pos: "right-0 bottom-2 lg:bottom-4", tint: "bg-[#ecf8f3] text-[#0e7f62]" },
];

// Portal look (Task 17): the app tabs' language: .ss-page kicker/title/sub, clay cards (.ss-clay), yellow main button
const FOCUS = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#fbbf24]";
const STEP_HEAD = "flex flex-col items-center text-center";
const STEP_TITLE = "ss-page-title";
const STEP_SUB = "ss-page-sub mx-auto text-center";
const CHOICE_GRID = "grid w-full max-w-[720px] grid-cols-2 gap-3 sm:gap-5";
// flex-1 down LiftCard's two inner divs so both cards' buttons line up at the bottom (h-full alone did not stretch)
const CHOICE_CARD = "ss-clay flex flex-col [&>div]:flex-1 [&>div>div:last-child]:flex-1";
const CHOICE_BODY = "flex flex-1 w-full flex-col items-center gap-2 px-2.5 py-3 text-center sm:gap-2.5 sm:px-5 sm:py-[18px]";
// fixed height so the whale never runs into the title below it
// (flex, not grid: a grid row grows to the image's own size and lets it spill over the title)
const IMG_BOX = "relative flex h-[76px] w-[76px] shrink-0 items-center justify-center lg:h-[112px] lg:w-[112px]";
const CARD_TITLE = "font-display text-[17px] font-black leading-tight text-[#134e4a] sm:text-xl";
const CARD_TEXT = "text-[13px] font-medium leading-snug text-slate-600 sm:text-[15px]";
const PILL = "ss-press mt-auto flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-3 text-sm font-black uppercase leading-tight sm:min-h-[48px] sm:text-[15px]";
// yellow = the main choice, teal = the other one
const PILL_TONE = { yellow: "ss-btn-grad", teal: "ss-btn-teal" };
const BACK_BTN = `ss-press ss-btn-line relative flex min-h-[44px] items-center gap-2 rounded-full px-[18px] text-sm font-bold sm:text-base ${FOCUS}`;
const SIGNIN_CARD = "ss-clay relative w-full max-w-[440px] space-y-5 px-5 pb-6 pt-7 sm:px-[30px] sm:pt-8";
// big sign-in buttons: yellow = Google (main), outline = Khách
const BIG_BTN = `ss-press flex min-h-[52px] w-full items-center justify-center gap-3 rounded-2xl px-4 py-3 font-display text-base font-black disabled:opacity-60 ${FOCUS}`;

function GoogleMark() {
  return (
    <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ffffff] shadow-sm">
      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" className="h-4 w-4" />
    </span>
  );
}

function ImgGlow({ tint }: { tint: string }) {
  return <span aria-hidden className={`absolute inset-[14px] rounded-full opacity-85 blur-[18px] ${tint}`} />;
}

/** One of the two big cards of the first step: happy whale = standard, whale with help symbols = support. */
function ModeCard({ mode, onPick, picked }: { mode: Mode; onPick: (m: Mode) => void; picked: boolean }) {
  const support = mode === "support";
  const rows = support ? SUPPORT_SWITCHES : STANDARD_FEATURES;
  // The card is a div (click anywhere) with a real button inside for keyboard and screen readers: a whole
  // card made of one <button> lost its stretch layout in the desktop app's older Chromium.
  return (
    <LiftCard
      onClick={() => onPick(mode)}
      className={`cursor-pointer ${CHOICE_CARD} ${picked ? "outline outline-[3px] outline-offset-2 outline-[#fbbf24]" : ""}`}
    >
      <div className={CHOICE_BODY}>
        <div aria-hidden className={IMG_BOX}>
          <ImgGlow tint={support ? "bg-[#99f6e4]" : "bg-[#fde68a]"} />
          {/* both cards use the whale; the support one is ringed by the help symbols */}
          <WhaleMascot mood={support ? "hello" : "great"} size={150} className={`relative drop-shadow-lg ${support ? "!h-[80%] !w-[80%]" : "!h-full !w-full"}`} />
          {support &&
            WHALE_BADGES.map(({ icon: Icon, pos, tint }) => (
              <span key={pos} className={`absolute ${pos} flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-md lg:h-7 lg:w-7 ${tint}`}>
                <Icon className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
              </span>
            ))}
        </div>
        <h2 className={CARD_TITLE}>{support ? "Chế độ hỗ trợ" : "Chế độ tiêu chuẩn"}</h2>
        <ul aria-hidden className="grid w-full min-w-0 gap-1.5 text-left sm:gap-2">
          {rows.map(({ icon: Icon, label }, i) => (
            <li key={label} className={`flex items-center gap-1.5 rounded-2xl py-0.5 sm:rounded-full pl-0.5 pr-2 text-[11px] font-extrabold leading-tight sm:gap-2.5 sm:py-[5px] sm:pl-[5px] sm:pr-3.5 sm:text-sm ${ROW_TINTS[i % ROW_TINTS.length]}`}>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white shadow-sm sm:h-[30px] sm:w-[30px]">
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
              {label}
            </li>
          ))}
        </ul>
        <button type="button" className={`${PILL} ${support ? PILL_TONE.teal : PILL_TONE.yellow} ${FOCUS}`}>
          <span className="sm:hidden">{support ? "Hỗ trợ" : "Tiêu chuẩn"}</span>
          <span className="hidden sm:inline">{support ? "Vào chế độ hỗ trợ" : "Vào chế độ tiêu chuẩn"}</span>
          <ArrowRight className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden />
        </button>
      </div>
    </LiftCard>
  );
}


export default function FullScreenAuthPortal({
  onLoginWithGoogle,
  selectedGrade,
  onSelectGrade,
  authLoading,
  selectedAvatarIdx = 0,
  onContinueAsGuest
}: FullScreenAuthPortalProps) {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [faceOpen, setFaceOpen] = useState(false);
  const [who, setWho] = useState<LoginRole | null>(getLoginRole);
  const pickWho = (r: LoginRole | null) => {
    setLoginRole(r);
    setWho(r);
  };
  const [mode, setMode] = useState<Mode | null>(null);
  const [need, setNeed] = useState<SupportNeed | null>(null);
  const lastMode = (() => {
    try {
      return localStorage.getItem(MODE_KEY) as Mode | null;
    } catch {
      return null;
    }
  })();
  const markAsked = () => {
    try {
      localStorage.setItem("smartstudy_support_asked_v1", String(Date.now())); // the mode answers the old "Bạn cần hỗ trợ gì?" question
    } catch {
      // ignore
    }
  };
  const pickNeed = (n: SupportNeed) => {
    setSupportNeed(n);
    markAsked();
    setNeed(n);
  };
  const pickMode = (m: Mode) => {
    if (m === "support") {
      setNeed(null); // next step: which difficulty
      setMode(m);
      return;
    }
    try {
      localStorage.setItem(MODE_KEY, m); // before setSupportProfile: its change event makes menus re-read the mode
      localStorage.setItem("smartstudy_support_asked_v1", String(Date.now())); // the mode answers the old "Bạn cần hỗ trợ gì?" question
    } catch {
      // storage blocked: the choice still applies for this visit
    }
    setSupportProfile(SUPPORT_OFF);
    setMode(m);
  };
  const profile = useSupportProfile(); // re-render when help is turned on, so the button shows it
  const helpOn = isSupportActive();
  const via: SupportNeed | "standard" = mode === "support" && need ? need : "standard";
  // Lần đầu trên máy này: Google lên trước (phải có tài khoản đã); lần sau khuôn mặt/PIN trở lại chỗ chính
  const [googleUsed] = useState(() => { try { return !!localStorage.getItem(SEEN_KEY); } catch { return false; } });
  useEffect(() => { try { localStorage.setItem(SEEN_KEY, "1"); } catch {} }, []);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showRedirectOption, setShowRedirectOption] = useState<boolean>(() => {
    return typeof window !== "undefined" && canUseRedirectSignIn() && (
      /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth < 768
    );
  });

  const handleGoogleLogin = async (forceRedirect = false) => {
    try {
      setIsLoggingIn(true);
      setErrorMessage(null);
      await onLoginWithGoogle({ forceRedirect });
      try { localStorage.setItem(SEEN_KEY, "1"); } catch {}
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
        !inApp && canUseRedirectSignIn() &&
          ["auth/popup-blocked", "auth/popup-closed-by-user", "auth/operation-not-supported-in-this-environment", "auth/internal-error"].includes(code)
      );
    } finally {
      setIsLoggingIn(false);
    }
  };


  return (
    <div className="auth-portal desktop-safe-top fixed inset-0 z-[120] flex flex-col justify-between overflow-y-auto overflow-x-hidden bg-[linear-gradient(170deg,#f0fdfa_0%,#F6FBF7_50%,#e6f4f4_100%)] font-sans">
      {/* 3D scene pinned behind the content (fixed, so it stays put while a short screen scrolls) */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <Suspense fallback={null}>
          <PortalScene3D />
        </Suspense>
        {/* dark mode: dim the light 3D ground so the footer text stays readable */}
        <div className="absolute inset-0 hidden bg-[#0b1220]/55 [html.ss-dark_&]:block" />
      </div>

      <header className="relative z-10 flex w-full shrink-0 items-center justify-between gap-3 px-4 py-3.5 sm:px-7 sm:py-[18px]">
        <BrandLogo size={40} tagline={false} />
        <button
          type="button"
          onClick={() => setAskOpen(true)}
          className={`ss-press ss-btn-teal ml-auto flex min-h-[44px] items-center gap-2 rounded-full px-[18px] text-sm font-black ${FOCUS}`}
        >
          <Settings className="h-4 w-4 shrink-0" aria-hidden />
          <span className="sr-only sm:hidden">Hỗ trợ</span>
          <span className="hidden sm:inline">Cài đặt hỗ trợ</span>
        </button>
      </header>

      {who === null ? (
      /* Step 0 (first visit only, remembered): student or parent */
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-5 px-3 py-4 sm:gap-[22px] sm:px-5 sm:py-6">
        <div className={`${STEP_HEAD} ss-portal-halo`}>
          <p className="ss-page-kicker">Chào mừng đến SmartStudy</p>
          <h1 className={STEP_TITLE}>Bạn là <span className="ss-accent">ai</span>?</h1>
        </div>
        <div className={CHOICE_GRID}>
          {([
            { r: "student", mood: "great", glow: "bg-[#fde68a]", tone: PILL_TONE.yellow, title: "Học sinh", text: "Học bài, luyện đề, chơi game học tập." },
            { r: "parent", mood: "thinking", glow: "bg-[#99f6e4]", tone: PILL_TONE.teal, title: "Phụ huynh", text: "Theo dõi việc học của con, gửi lời nhắn, đặt thời gian học." },
          ] as const).map(({ r, mood, glow, tone, title, text }) => (
            <LiftCard key={r} className={CHOICE_CARD}>
              <button type="button" onClick={() => pickWho(r)} className={`${CHOICE_BODY} rounded-[inherit] focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-4 focus-visible:outline-[#fbbf24]`}>
                <span aria-hidden className={IMG_BOX}>
                  <ImgGlow tint={glow} />
                  <WhaleMascot mood={mood} size={150} className="relative !h-full !w-full drop-shadow-lg" />
                </span>
                <span className={CARD_TITLE}>{title}</span>
                <span className={CARD_TEXT}>{text}</span>
                <span aria-hidden className={`${PILL} ${tone}`}>
                  Chọn <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
              </button>
            </LiftCard>
          ))}
        </div>
        <p className={`${STEP_SUB} ss-portal-halo`}>Chỉ chọn một lần, lần sau đăng nhập là vào thẳng.</p>
        {onContinueAsGuest && (
          // One tap to try it: student, standard mode, guest, straight to the home page (the 12-step guide
          // stays available from Cài đặt). Took 5 screens before (ChatGPT review, 2026-12-10).
          <button
            type="button"
            onClick={() => {
              pickWho("student");
              pickMode("standard");
              try { localStorage.setItem("smartstudy_tour_done", "1"); } catch {}
              onContinueAsGuest();
            }}
            className={`ss-press min-h-[48px] rounded-2xl border-2 border-[#0d9488] bg-white px-6 text-base font-black text-[#0f766e] hover:bg-[#f0fdfa] ${FOCUS}`}
          >
            Học thử ngay, không cần đăng nhập
          </button>
        )}
      </main>
      ) : who === "parent" ? (
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 items-center justify-center px-3 py-4 sm:px-4 sm:py-6">
        <div className={SIGNIN_CARD}>
          <div className={STEP_HEAD}>
            <p className="ss-page-kicker">Phụ huynh</p>
            <h2 className={STEP_TITLE}>Đăng <span className="ss-accent">nhập</span></h2>
          </div>
          <p className="-mt-2 text-center text-sm text-slate-600">Dùng tài khoản Google của bố mẹ, rồi mời con kết nối bằng email của con.</p>
          {errorMessage && (
            <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden />
              <span>{errorMessage}</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => handleGoogleLogin(false)}
            disabled={isLoggingIn || authLoading}
            className={`ss-btn-google flex min-h-[52px] w-full items-center justify-center gap-3 rounded-2xl px-4 py-3 font-display text-base font-black transition active:translate-y-0.5 active:shadow-none disabled:opacity-60 ${FOCUS}`}
          >
            {isLoggingIn || authLoading ? <RefreshCw className="h-5 w-5 shrink-0 animate-spin" aria-hidden /> : <GoogleMark />}
            <span>{isLoggingIn || authLoading ? "Đang đăng nhập..." : "Đăng nhập bằng Google"}</span>
          </button>
          {showRedirectOption && (
            <button type="button" onClick={() => handleGoogleLogin(true)} disabled={isLoggingIn || authLoading} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900 hover:bg-amber-100">
              <Globe className="h-4 w-4 shrink-0 text-amber-700" aria-hidden />
              <span>Đăng nhập bằng cách chuyển trang</span>
            </button>
          )}
          <button type="button" onClick={() => pickWho(null)} className="mx-auto flex min-h-[44px] items-center gap-1 rounded-xl px-3 text-sm font-bold text-[#0f766e] hover:bg-[#f0fdfa]">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Tôi là học sinh
          </button>
        </div>
      </main>
      ) : mode === "support" && need === null ? (
      /* Step 1b: which difficulty; only its help is turned on */
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4 px-3 py-4 sm:gap-[22px] sm:px-5 sm:py-6">
        <div className={`${STEP_HEAD} ss-portal-halo`}>
          <p className="ss-page-kicker">Chế độ hỗ trợ</p>
          <h1 className={STEP_TITLE}>Bạn gặp khó khăn ở <span className="ss-accent">phần nào?</span></h1>
          <p className={STEP_SUB}>Chọn một. SmartStudy chỉ bật hỗ trợ cho phần đó.</p>
        </div>
        <div className={CHOICE_GRID}>
          {NEEDS.map(({ id, label, hint }) => {
            const hearing = id === "hearing";
            return (
              <LiftCard key={id} className={CHOICE_CARD}>
                <button type="button" onClick={() => pickNeed(id)} className={`${CHOICE_BODY} rounded-[inherit] focus-visible:outline focus-visible:outline-[3px] focus-visible:-outline-offset-4 focus-visible:outline-[#fbbf24]`}>
                  <span aria-hidden className={IMG_BOX}>
                    <ImgGlow tint={hearing ? "bg-[#fde68a]" : "bg-[#99f6e4]"} />
                    <img
                      src={hearing ? "/mascots/whale/need-hearing.webp" : "/mascots/whale/need-motor.webp"}
                      alt=""
                      draggable={false}
                      className="relative h-full w-full object-contain drop-shadow-lg"
                    />
                  </span>
                  <span className={CARD_TITLE}>{label}</span>
                  <span className={CARD_TEXT}>{hint}</span>
                  <span aria-hidden className={`${PILL} ${hearing ? PILL_TONE.yellow : PILL_TONE.teal}`}>
                    Chọn <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                </button>
              </LiftCard>
            );
          })}
        </div>
        <button type="button" onClick={() => setMode(null)} className={BACK_BTN}>
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Quay lại
        </button>
      </main>
      ) : mode === null ? (
      /* Step 1: pick the interface first, so a student who needs help gets it before any sign-in */
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4 px-3 py-4 sm:gap-[22px] sm:px-5 sm:py-6">
        <div className={`${STEP_HEAD} ss-portal-halo`}>
          <p className="ss-page-kicker">Học sinh</p>
          <h1 className={STEP_TITLE}>Chọn chế độ <span className="ss-accent">học tập</span></h1>
        </div>
        <div className={CHOICE_GRID}>
          <ModeCard mode="standard" onPick={pickMode} picked={lastMode === "standard"} />
          <ModeCard mode="support" onPick={pickMode} picked={lastMode === "support"} />
        </div>
        <button type="button" onClick={() => pickWho(null)} className={BACK_BTN}>
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Đổi: học sinh / phụ huynh
        </button>
      </main>
      ) : (
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-5 px-3 py-4 sm:px-6 sm:py-8">
        <div className="w-full">
          {/* only the sign-in card */}
          <div className="flex justify-center">
            {/* no hover lift here: it holds the sign-in buttons */}
            <div className={SIGNIN_CARD}>

              <span className="absolute right-3.5 top-[18px] flex items-center gap-1 rounded-full bg-[#fef3c7] px-2.5 py-1 text-[11px] font-black text-[#92400e]">
                <WifiOff className="h-3.5 w-3.5" aria-hidden />
                Học khi mất wifi
              </span>
              <div className={`${STEP_HEAD} pt-6 sm:pt-4`}>
                <p className="ss-page-kicker">{mode === "support" ? `Hỗ trợ: ${need === "motor" ? "khó vận động" : "khó nghe"}` : "Chế độ tiêu chuẩn"}</p>
                <h2 className={STEP_TITLE}>Vào <span className="ss-accent">học</span></h2>
              </div>

              {mode === "support" ? (
                <ul aria-label="Hỗ trợ đang bật" className="space-y-2">
                  {SUPPORT_SWITCHES.filter((s) => NEEDS.find((n) => n.id === need)?.keys.includes(s.key)).map(({ key, on, off, icon: Icon, label, hint }) => {
                    const isOn = profile[key] === on;
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isOn}
                          onClick={() => setSupportProfile({ [key]: isOn ? off : on })}
                          className={`flex min-h-[52px] w-full items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left transition ${isOn ? "border-[#13808a] bg-[#e6f6f3]" : "border-[#b2ebe2] bg-white"}`}
                        >
                          <Icon className="h-6 w-6 shrink-0 text-[#13808a]" aria-hidden />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-black text-[#0e5f66]" title={hint}>{label}</span>
                          </span>
                          <span aria-hidden className={`relative h-6 w-11 shrink-0 rounded-full transition ${isOn ? "bg-[#13808a]" : "bg-slate-300"}`}>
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
                  helpOn ? "border-[#13808a] bg-[#e6f6f3]" : "border-dashed border-[#13808a]/60 bg-white hover:bg-[#f0faf8]"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-black text-[#0e5f66]">{helpOn ? "Đang bật hỗ trợ" : "Bạn cần hỗ trợ khi học?"}</span>
                </span>
                {helpOn && <Check className="h-5 w-5 shrink-0 text-[#13808a]" aria-hidden />}
              </button>
              )}


              {errorMessage && (
                <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="space-y-2.5">
                {/* Lần đầu trên máy này: nút Google lên trước (chỗ của khuôn mặt/PIN). Từ lần sau,
                    khuôn mặt (motor) hoặc PIN (hearing) trở lại chỗ chính; Google lùi xuống link phụ. */}
                {(via === "standard" || !googleUsed) && (
                <button
                  type="button"
                  onClick={() => handleGoogleLogin(false)}
                  disabled={isLoggingIn || authLoading}
                  className={`ss-btn-google flex min-h-[52px] w-full items-center justify-center gap-3 rounded-2xl px-4 py-3 font-display text-base font-black transition active:translate-y-0.5 active:shadow-none disabled:opacity-60 ${FOCUS}`}
                >
                  {isLoggingIn || authLoading ? (
                    <>
                      <RefreshCw className="h-5 w-5 shrink-0 animate-spin" aria-hidden />
                      <span>{isLoggingIn && isDesktopApp() ? "Đang chờ đăng nhập trong trình duyệt..." : "Đang đăng nhập..."}</span>
                    </>
                  ) : (
                    <>
                      <GoogleMark />
                      <span>Đăng nhập bằng Google</span>
                    </>
                  )}
                </button>
                )}

                {(via === "hearing" && googleUsed) && (
                <button
                  type="button"
                  onClick={() => setPinOpen(true)}
                  disabled={isLoggingIn || authLoading}
                  className="ss-btn-grad flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl px-4 py-3 font-display text-lg font-black text-white transition disabled:opacity-60"
                >
                  <KeyRound className="h-6 w-6 shrink-0" aria-hidden />
                  <span>Đăng nhập bằng mã PIN</span>
                </button>
                )}

                {(via === "motor" && googleUsed) && (
                <button
                  type="button"
                  onClick={() => setFaceOpen(true)}
                  disabled={isLoggingIn || authLoading}
                  className="ss-btn-grad flex min-h-[64px] w-full items-center justify-center gap-3 rounded-2xl px-4 py-3 font-display text-lg font-black text-white transition disabled:opacity-60"
                >
                  <ScanFace className="h-7 w-7 shrink-0" aria-hidden />
                  <span>Đăng nhập bằng khuôn mặt</span>
                </button>
                )}

                {via === "motor" && profile.voiceAssistant && !isLoggingIn && googleUsed && (
                  <p className="flex items-center justify-center gap-1.5 text-center text-sm font-bold text-[#0f766e]">
                    <Mic className="h-4 w-4 shrink-0" aria-hidden />
                    Hoặc nói “đăng nhập”
                  </p>
                )}

                {(via !== "standard" && googleUsed) && (
                  <button
                    type="button"
                    onClick={() => handleGoogleLogin(false)}
                    disabled={isLoggingIn || authLoading}
                    className="mx-auto flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-sm font-bold text-[#0f766e] underline underline-offset-2 hover:bg-[#f0fdfa] disabled:opacity-60"
                  >
                    {isLoggingIn ? <RefreshCw className="h-4 w-4 animate-spin" aria-hidden /> : <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" aria-hidden className="h-4 w-4" />}
                    Lần đầu dùng? Tạo tài khoản với Google
                  </button>
                )}

                {(via !== "standard" && !googleUsed) && (
                  <button
                    type="button"
                    onClick={() => (via === "motor" ? setFaceOpen(true) : setPinOpen(true))}
                    disabled={isLoggingIn || authLoading}
                    className="mx-auto flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-sm font-bold text-[#0f766e] underline underline-offset-2 hover:bg-[#f0fdfa] disabled:opacity-60"
                  >
                    {via === "motor" ? <ScanFace className="h-4 w-4" aria-hidden /> : <KeyRound className="h-4 w-4" aria-hidden />}
                    {via === "motor" ? "Đã có tài khoản? Đăng nhập bằng khuôn mặt" : "Đã có tài khoản? Đăng nhập bằng mã PIN"}
                  </button>
                )}

                {isLoggingIn && isDesktopApp() && (
                  <p role="status" className="text-center text-sm text-slate-600">
                    Trình duyệt trên máy đã mở trang đăng nhập Google. Đăng nhập xong, quay lại cửa sổ này.
                  </p>
                )}

                {showRedirectOption && via === "standard" && (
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

                {onContinueAsGuest && (
                  <div className="space-y-2 pt-1 text-center">
                    <p aria-hidden className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-slate-500 before:h-px before:flex-1 before:bg-[#ccfbf1] after:h-px after:flex-1 after:bg-[#ccfbf1] [html.ss-dark_&]:before:bg-[#1d3f3b] [html.ss-dark_&]:after:bg-[#1d3f3b]">hoặc</p>
                    {/* the support choice above is already saved on this device, so a guest keeps it */}
                    <button
                      type="button"
                      onClick={onContinueAsGuest}
                      disabled={isLoggingIn}
                      className={`ss-btn-line ${BIG_BTN}`}
                    >
                      Vào học dạng Khách
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </button>
                    <p className="text-xs text-slate-600">Dữ liệu của Khách chỉ lưu trên máy này. Đăng nhập Google để giữ lâu dài.</p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setMode(null)}
                  className="mx-auto flex min-h-[44px] items-center gap-1 rounded-xl px-3 text-sm font-bold text-[#0f766e] hover:bg-[#f0fdfa]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden />
                  Đổi chế độ
                </button>
              </div>

            </div>
          </div>
        </div>
      </main>
      )}

      <footer className="relative z-10 mx-auto flex w-full max-w-4xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-3 text-xs font-medium text-slate-600 sm:justify-between sm:px-6 sm:text-sm">
        <span>© 2026 SmartStudy · Dành cho học sinh THCS</span>
        <span className="flex items-center gap-1"><ShieldCheck className="h-4 w-4 text-[#0f766e]" aria-hidden />Bảo mật Firebase</span>
      </footer>

      {askOpen && <SupportAskDialog onClose={() => setAskOpen(false)} />}
      {pinOpen && <PinLoginDialog onClose={() => setPinOpen(false)} />}
      {faceOpen && <FaceLoginDialog onClose={() => setFaceOpen(false)} />}
    </div>
  );
}
