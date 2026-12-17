// Hands-free Voice Assistant (active ONLY after the user has entered the app via Guest or Google sign-in;
// NEVER mounted on the auth/lobby screen).
// Strictly wake-first: the user must call "Này SmartStudy" / "Hey SmartStudy" (or the short easy alias
// "Này Smart" / "Hey Smart" / "OK Smart") before waking up. Supports both Vietnamese (vi-VN) and English (en-US)
// recognition with 5-alternative matching, fast interim wake feedback, echo suppression, slow lesson auto-scroll,
// direct section navigation, and context-aware bilingual AI Q&A.
import React, { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Globe, Mic, MicOff, Pause, VolumeX, X } from "lucide-react";
import { setSupportProfile, useSupportNeed, useSupportProfile } from "../../lib/support/profile";
import {
  afterWakeAlternatives,
  afterWakeGrammar,
  cleanCommand,
  fold,
  isGoodbye,
  isLikelyEnglish,
  matchActiveScrollCommand,
  wakeGrammar,
} from "../../lib/voice/wake";
import { speakEn, speakVi, stopSpeaking } from "../../features/tools/conversation/speakVi";
import {
  canAutoStartHandsFree,
  createInitialMicFsmState,
  micPermissionReducer,
  type MicPermissionState,
  writeDismissedThisSession,
} from "../../lib/voice/micPermissionFsm";
import { VoiceEqualizer } from "../ui/MotionPrimitives";

export const ASK_AI_EVENT = "smartstudy:ask-ai";
export const PENDING_ASK_KEY = "smartstudy_pending_ask";
const VOICE_LANG_KEY = "smartstudy_voice_lang";

export type VoiceLang = "vi-VN" | "en-US";

export interface VoiceControlProps {
  activeTab?: string;
  paused?: boolean;
  onNavigateTab?: (tabId: string) => void;
  onOpenAIChat?: () => void;
  onOpenSettings?: () => void;
  onGoBack?: () => void;
}

const AWAKE_MS = 18_000;
const ECHO_COOLDOWN_MS = 750;
const INTERIM_WAKE_SETTLE_MS = 900;
const DEFAULT_SLOW_SCROLL_PX_PER_SEC = 28;
const MIN_SLOW_SCROLL_PX_PER_SEC = 14;
const MAX_SLOW_SCROLL_PX_PER_SEC = 76;

function readSavedVoiceLang(): VoiceLang {
  try {
    return localStorage.getItem(VOICE_LANG_KEY) === "en-US" ? "en-US" : "vi-VN";
  } catch {
    return "vi-VN";
  }
}

const visible = (el: Element) => {
  const r = el.getBoundingClientRect();
  return (
    r.width > 0 &&
    r.height > 0 &&
    r.bottom > 0 &&
    r.top < innerHeight &&
    getComputedStyle(el).visibility !== "hidden"
  );
};

const screenWords = () =>
  [...document.querySelectorAll<HTMLElement>('button, a[href], [role="button"], [role="tab"]')]
    .filter((el) => visible(el) && !el.closest("[data-voice-panel]"))
    .flatMap((el) => (el.getAttribute("aria-label") || el.innerText || "").toLowerCase().split(/[^\p{L}]+/u))
    .filter(Boolean);

const labelOf = (el: Element) =>
  fold(el.getAttribute("aria-label") || (el as HTMLElement).innerText || el.getAttribute("title") || "");

/** Reads visible main heading on screen so AI understands contextual questions like "tóm tắt bài này". */
function getCurrentScreenContext(): string {
  try {
    const headings = [...document.querySelectorAll<HTMLElement>("main h1, main h2, h1, h2")]
      .filter((el) => visible(el) && !el.closest("[data-voice-panel]"))
      .map((el) => el.innerText.replace(/\s+/g, " ").trim())
      .filter((t) => t.length >= 3 && t.length <= 120);
    const unique = [...new Set(headings)].slice(0, 3);
    return unique.join(" | ");
  } catch {
    return "";
  }
}

/** Finds the best visible control for a spoken name: exact label first, then shortest label containing it. */
export function findControl(name: string, root: ParentNode = document): HTMLElement | null {
  const want = fold(name);
  if (!want) return null;
  const all = [
    ...root.querySelectorAll<HTMLElement>(
      'button, a[href], [role="button"], [role="tab"], [role="menuitem"], [role="radio"]',
    ),
  ].filter((el) => !(el as HTMLButtonElement).disabled && visible(el) && !el.closest("[data-voice-panel]"));
  const labelled = all.map((el) => ({ el, l: labelOf(el) }));
  const words = want.split(" ").filter((w) => w.length > 1);
  const shortLabel = (l: string) => l.split(" ").length <= 2;
  const scored = labelled.filter((x) => ` ${x.l} `.includes(` ${want} `) && (words.length >= 2 || shortLabel(x.l)));
  scored.sort((a, b) => Number(b.l === want) - Number(a.l === want) || a.l.length - b.l.length);
  if (scored[0]) return scored[0].el;
  const hits = labelled
    .map((x) => ({ ...x, n: words.filter((w) => ` ${x.l} `.includes(` ${w} `)).length }))
    .filter((x) => x.n >= Math.max(1, Math.ceil(words.length / 2)) && (x.n >= 2 || shortLabel(x.l)))
    .sort((a, b) => b.n - a.n || a.l.length - b.l.length);
  return hits[0]?.el ?? null;
}

/** Picks the primary scrollable element currently on screen (lesson container, modal, or main viewport). */
function getActiveScrollTarget(): HTMLElement | Window {
  const main = document.getElementById("main_content_scroll");
  if (main && main.scrollHeight > main.clientHeight + 24) return main;
  const docEl = document.scrollingElement as HTMLElement | null;
  if (docEl && docEl.scrollHeight > docEl.clientHeight + 24) return docEl;
  return window;
}

function scrollStep(deltaY: number) {
  const target = getActiveScrollTarget();
  if (target instanceof HTMLElement) {
    target.scrollBy({ top: deltaY, behavior: "smooth" });
  } else {
    window.scrollBy({ top: deltaY, behavior: "smooth" });
  }
}

function scrollToEdge(edge: "top" | "bottom") {
  const target = getActiveScrollTarget();
  if (target instanceof HTMLElement) {
    target.scrollTo({ top: edge === "top" ? 0 : target.scrollHeight, behavior: "smooth" });
  } else {
    const top = edge === "top" ? 0 : document.documentElement.scrollHeight;
    window.scrollTo({ top, behavior: "smooth" });
  }
}

/** Direct section navigation map (Vietnamese + English) so voice works even when dropdown menus are closed. */
const SECTION_ROUTES: {
  patterns: RegExp[];
  tab?: string;
  action?: "ai-chat" | "settings";
  labelVi: string;
  labelEn: string;
}[] = [
  {
    patterns: [/\b(?:trang chu|ve nha|man hinh chinh|home|dashboard|main screen)\b/],
    tab: "dashboard",
    labelVi: "Trang chủ",
    labelEn: "Home",
  },
  {
    patterns: [
      /\b(?:hoc bai va on tap|hoc bai|on tap|tao bai hoc|soan bai|hoc moi|open lessons?|lessons?|study|learn|review lesson)\b/,
    ],
    tab: "learn",
    labelVi: "Học bài và ôn tập",
    labelEn: "Study and Review",
  },
  {
    patterns: [/\b(?:ban do tri thuc|so do tri thuc|ban do|knowledge map|mind map)\b/],
    tab: "knowledge-map",
    labelVi: "Bản đồ tri thức",
    labelEn: "Knowledge Map",
  },
  {
    patterns: [/\b(?:luyen de|trac nghiem|lam kiem tra|kiem tra|quiz|quizzes|practice test|exam|test)\b/],
    tab: "quiz",
    labelVi: "Luyện đề",
    labelEn: "Practice Quiz",
  },
  {
    patterns: [/\b(?:flashcard|flashcards|the nho|the ghi nho)\b/],
    tab: "flashcards",
    labelVi: "Flashcard",
    labelEn: "Flashcards",
  },
  {
    patterns: [/\b(?:tro choi|game|games|choi game|play game)\b/],
    tab: "games",
    labelVi: "Trò chơi",
    labelEn: "Games",
  },
  {
    patterns: [/\b(?:dau truong|thi dau|pk|arena|battle)\b/],
    tab: "pk",
    labelVi: "Đấu trường PK",
    labelEn: "PK Arena",
  },
  {
    patterns: [/\b(?:tu dien|tra tu|dich thuat|dich tieng anh|dictionary|translate)\b/],
    tab: "dictionary",
    labelVi: "Tra từ và Dịch",
    labelEn: "Dictionary and Translate",
  },
  {
    patterns: [/\b(?:ve hinh|hinh hoc|bang ve|geometry|drawing|draw)\b/],
    tab: "geomath",
    labelVi: "Vẽ hình nháp",
    labelEn: "Geometry Sketch",
  },
  {
    patterns: [/\b(?:tien ich|hop cong cu|cong cu|tools|toolbox|utilities)\b/],
    tab: "tools",
    labelVi: "Tiện ích",
    labelEn: "Tools",
  },
  {
    patterns: [/\b(?:podcast|nghe podcast)\b/],
    tab: "podcast",
    labelVi: "Podcast",
    labelEn: "Podcast",
  },
  {
    patterns: [/\b(?:cua hang|doi qua|shop|store|rewards)\b/],
    tab: "shop",
    labelVi: "Cửa hàng",
    labelEn: "Shop",
  },
  {
    patterns: [/\b(?:bang vang|xep hang|leaderboard|ranking)\b/],
    tab: "leaderboard",
    labelVi: "Bảng vàng",
    labelEn: "Leaderboard",
  },
  {
    patterns: [/\b(?:ho so|tai khoan|trang ca nhan|profile|account)\b/],
    tab: "profile",
    labelVi: "Hồ sơ",
    labelEn: "Profile",
  },
  {
    patterns: [/\b(?:cai dat|thiet lap|settings|preferences)\b/],
    action: "settings",
    labelVi: "Cài đặt",
    labelEn: "Settings",
  },
  {
    patterns: [/\b(?:tro ly ai|mo chat|khung chat|chat ai|ai chat|open chat)\b/],
    action: "ai-chat",
    labelVi: "Trợ lý AI",
    labelEn: "AI Chat",
  },
];

export interface CommandHandlers {
  lang?: VoiceLang;
  onNavigateTab?: (tabId: string) => void;
  onOpenAIChat?: () => void;
  onOpenSettings?: () => void;
  onGoBack?: () => void;
  onSwitchLang?: (lang: VoiceLang) => string;
  onStartSlowScroll?: (direction: 1 | -1) => string;
  onAdjustSlowScroll?: (delta: number) => string;
  onStopSlowScroll?: () => string;
  onStopAllAudio?: () => string;
}

/** Runs one spoken command (Vietnamese or English); returns spoken confirmation, or null when it's a study question. */
export function runVoiceCommand(raw: string, handlers: CommandHandlers = {}): string | null {
  const said = cleanCommand(raw);
  if (!said) return null;
  const en = handlers.lang === "en-US" || isLikelyEnglish(raw);

  // 0. Language switching ("chuyển tiếng Anh" / "switch to English" / "chuyển tiếng Việt" / "switch to Vietnamese")
  if (
    /\b(?:chuyen sang tieng anh|chuyen tieng anh|noi tieng anh|che do tieng anh|nghe tieng anh|switch to english|english mode|speak english)\b/.test(
      said,
    )
  ) {
    return handlers.onSwitchLang ? handlers.onSwitchLang("en-US") : "Switched to English voice mode.";
  }
  if (
    /\b(?:chuyen sang tieng viet|chuyen tieng viet|noi tieng viet|che do tieng viet|nghe tieng viet|switch to vietnamese|vietnamese mode|speak vietnamese)\b/.test(
      said,
    )
  ) {
    return handlers.onSwitchLang ? handlers.onSwitchLang("vi-VN") : "Đã chuyển sang chế độ giọng tiếng Việt.";
  }

  // 1. Stop audio / stop scrolling immediately
  if (/^(?:im lang|dung doc|tat tieng|ngung doc|tat am thanh|stop reading|stop talking|be quiet|mute|silence)\b/.test(said)) {
    return handlers.onStopAllAudio ? handlers.onStopAllAudio() : (stopSpeaking(), en ? "Stopped reading." : "Đã dừng đọc.");
  }
  if (
    /\b(?:dung cuon|ngung cuon|tat cuon|dung luot|ngung luot|dung lai|tam dung cuon|stop scrolling|stop scroll|pause scrolling)\b/.test(
      said,
    )
  ) {
    return handlers.onStopSlowScroll ? handlers.onStopSlowScroll() : en ? "Stopped scrolling." : "Đã dừng cuộn.";
  }

  // 2. Slow continuous reading scroll (for students with motor disabilities)
  if (/\b(?:cuon len cham|luot len cham|tu cuon len|scroll up slowly|slow scroll up)\b/.test(said)) {
    return handlers.onStartSlowScroll
      ? handlers.onStartSlowScroll(-1)
      : en
        ? "Scrolling up slowly."
        : "Đang cuộn chậm lên.";
  }
  if (/\b(?:cuon cham hon|luot cham hon|cham hon|cham lai|giam toc do|scroll slower|slower|slow down)\b/.test(said)) {
    return handlers.onAdjustSlowScroll
      ? handlers.onAdjustSlowScroll(-8)
      : en
        ? "Scrolling slower."
        : "Đã giảm tốc độ cuộn.";
  }
  if (/\b(?:cuon nhanh hon|luot nhanh hon|nhanh hon|nhanh len|tang toc do|scroll faster|faster|speed up)\b/.test(said)) {
    return handlers.onAdjustSlowScroll
      ? handlers.onAdjustSlowScroll(10)
      : en
        ? "Scrolling faster."
        : "Đã tăng tốc độ cuộn.";
  }
  if (
    /\b(?:cuon cham|luot cham|tu dong cuon|tu cuon|tu luot|luot bai hoc|cuon bai hoc|doc cuon cham|cuon tu tu|luot tu tu|scroll slowly|slow scroll|auto scroll|scroll down slowly)\b/.test(
      said,
    )
  ) {
    return handlers.onStartSlowScroll
      ? handlers.onStartSlowScroll(1)
      : en
        ? "Slowly scrolling the lesson."
        : "Đang cuộn chậm bài học.";
  }

  // 3. Step & edge scrolling
  if (/\b(?:len dau trang|ve dau trang|ve dau bai|dau bai|scroll to top|top of page|back to top)\b/.test(said)) {
    scrollToEdge("top");
    return en ? "Scrolled to the top." : "Đã về đầu trang.";
  }
  if (/\b(?:xuong cuoi trang|cuoi trang|cuoi bai|scroll to bottom|bottom of page)\b/.test(said)) {
    scrollToEdge("bottom");
    return en ? "Scrolled to the bottom." : "Đã xuống cuối trang.";
  }
  if (/^(?:cuon|luot|keo|di|truot) xuong\b|^xuong(?: duoi)?$|^scroll down\b|^page down\b/.test(said)) {
    scrollStep(Math.round(window.innerHeight * 0.62));
    return en ? "Scrolled down." : "Đã cuộn xuống.";
  }
  if (/^(?:cuon|luot|keo|di|truot) len\b|^len(?: tren)?$|^scroll up\b|^page up\b/.test(said)) {
    scrollStep(-Math.round(window.innerHeight * 0.62));
    return en ? "Scrolled up." : "Đã cuộn lên.";
  }

  // 4. Close / Back
  if (/^(?:dong|thoat|tat cua so|close|exit|dismiss)\b/.test(said)) {
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    return en ? "Closed." : "Đã đóng.";
  }
  if (/^(?:quay lai|tro lai|tro ve|go back|back)\b/.test(said)) {
    const backBtn = findControl("quay lại");
    if (backBtn) {
      backBtn.click();
      return en ? "Went back." : "Đã quay lại.";
    }
    if (handlers.onGoBack) {
      handlers.onGoBack();
      return en ? "Went back." : "Đã quay lại.";
    }
    return history.length > 1
      ? (history.back(), en ? "Went back." : "Đã quay lại.")
      : en
        ? "No previous page."
        : "Không có trang trước để quay lại.";
  }

  // 5. Quiz answer selection
  const answer = /^(?:chon|dap an|choose|pick|select|answer)(?: dap an| option| answer)? ([abcd])\b/.exec(said);
  if (answer) {
    const letter = answer[1];
    const btn = [...document.querySelectorAll<HTMLElement>("button")].find(
      (b) => visible(b) && new RegExp(`^${letter}[.):\\s]`).test(labelOf(b)),
    );
    return btn
      ? (btn.click(), en ? `Selected option ${letter.toUpperCase()}.` : `Đã chọn đáp án ${letter.toUpperCase()}.`)
      : en
        ? `Option ${letter.toUpperCase()} is not visible.`
        : `Không thấy đáp án ${letter.toUpperCase()}.`;
  }

  // 6. Read current lesson/question aloud on explicit voice request
  if (/^(?:doc bai|nghe bai|doc cau hoi|nghe cau hoi|doc to|read lesson|read aloud|read question)\b/.test(said)) {
    const readBtn =
      findControl("đọc bài") || findControl("nghe câu hỏi") || findControl("nghe tóm tắt") || findControl("nghe bài");
    if (readBtn) {
      readBtn.click();
      return "";
    }
  }

  // 7. Direct navigation to any app section (works even when top nav dropdowns are closed)
  const navIntent = /^(?:mo|vao|den|di|chuyen|sang|ve|xem|bat|hoc|luyen|tra|choi|open|go|show|start|visit)\b/.test(said);
  if (navIntent || said.split(" ").length <= 4) {
    for (const route of SECTION_ROUTES) {
      if (route.patterns.some((re) => re.test(said))) {
        const label = en ? route.labelEn : route.labelVi;
        if (route.action === "settings" && handlers.onOpenSettings) {
          handlers.onOpenSettings();
          return en ? `Opened ${label}.` : `Đã mở ${label}.`;
        }
        if (route.action === "ai-chat" && handlers.onOpenAIChat) {
          handlers.onOpenAIChat();
          return en ? `Opened ${label}.` : `Đã mở ${label}.`;
        }
        if (route.tab && handlers.onNavigateTab) {
          handlers.onNavigateTab(route.tab);
          return en ? `Opened ${label}.` : `Đã mở ${label}.`;
        }
      }
    }
  }

  // 8. Generic on-screen button / lesson row click ("mở bài 1", "bấm lớp 8", "bấm toán", "click start")
  const open = /^(?:mo|bam|nhan|cham|vao|chon|open|click|tap|press|select) (.+)$/.exec(said);
  if (open) {
    const el = findControl(open[1]);
    if (el) {
      el.click();
      const short = (el.getAttribute("aria-label") || el.innerText || open[1]).trim().split("\n")[0].slice(0, 42);
      return en ? `Opened ${short}.` : `Đã mở ${short}.`;
    }
  }

  return null;
}

const cleanForSpeech = (s: string) =>
  s
    .replace(/```[\s\S]*?```/g, "")
    .replace(/\$+/g, "")
    .replace(/[*#_`\\|>~]/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 480);

async function answerStudyQuestion(q: string, preferEnglish: boolean): Promise<{ text: string; isEn: boolean }> {
  const isEn = preferEnglish || isLikelyEnglish(q);

  // 1. Instant local curriculum knowledge base first (for Vietnamese curriculum queries)
  if (!isEn) {
    try {
      const { localAnswer } = await import("../../lib/localMind");
      const local = await localAnswer(q);
      if (local.found && local.answer) return { text: local.answer, isEn: false };
    } catch {}
  }

  // 2. Online AI tutor (/api/chat) with light on-screen lesson context for best comprehension
  if (typeof navigator === "undefined" || navigator.onLine !== false) {
    try {
      const screenCtx = getCurrentScreenContext();
      const ctxNote = screenCtx ? ` (Người dùng đang xem trên màn hình: ${screenCtx})` : "";
      const instruction = isEn
        ? `[Reply clearly and naturally in 2 to 4 concise English sentences suitable for voice read-aloud. No markdown tables or complex symbols.${ctxNote}] `
        : `[Trả lời rõ ràng, tự nhiên, dễ hiểu trong 2 đến 4 câu tiếng Việt ngắn gọn để đọc bằng giọng nói, không dùng bảng hay ký hiệu phức tạp.${ctxNote}] `;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: instruction + q,
          history: [],
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.success && typeof data.reply === "string" && data.reply.trim()) {
          const replyText = data.reply.trim();
          return { text: replyText, isEn: isEn || isLikelyEnglish(replyText) };
        }
      }
    } catch {}
  }

  // 3. Offline on-device LLM fallback if downloaded
  try {
    const llm = await import("../../lib/onDeviceLLM");
    if (llm.isModelDownloaded()) {
      const ans = await llm.askOnDevice(q, "");
      if (ans?.trim()) return { text: ans.trim(), isEn: isLikelyEnglish(ans) };
    }
  } catch {}

  return {
    text: isEn
      ? "I could not reach the study tutor right now. Please try asking again in a moment."
      : "Mình chưa kết nối được với trợ lý AI ngay lúc này. Bạn thử hỏi lại sau một chút nhé.",
    isEn,
  };
}

type Phase = "idle" | "needs-permission" | "loading" | "sleep" | "awake" | "thinking" | "speaking" | "error";

export default function VoiceControl({
  activeTab,
  paused = false,
  onNavigateTab,
  onOpenAIChat,
  onOpenSettings,
  onGoBack,
}: VoiceControlProps) {
  const { voiceAssistant, voicePanel } = useSupportProfile();
  const supportNeed = useSupportNeed();
  const active = voiceAssistant && supportNeed !== "hearing" && !paused;

  const [voiceLang, setVoiceLang] = useState<VoiceLang>(readSavedVoiceLang);
  const [phase, setPhase] = useState<Phase>("idle");
  const [showGuide, setShowGuide] = useState(false);
  const [heard, setHeard] = useState("");
  const [reply, setReply] = useState("");
  const [partial, setPartial] = useState("");
  const [autoScrollSpeed, setAutoScrollSpeed] = useState<number>(0); // 0 = off, >0 down px/s, <0 up px/s
  const [engineLabel, setEngineLabel] = useState<"web" | "vosk">("web");
  const [micFsm, dispatchMic] = useReducer(micPermissionReducer, undefined, () => createInitialMicFsmState());

  const micFsmRef = useRef(micFsm);
  micFsmRef.current = micFsm;

  const voiceLangRef = useRef<VoiceLang>(voiceLang);
  voiceLangRef.current = voiceLang;

  const awakeUntilRef = useRef(0);
  const busyRef = useRef(false);
  const speakingRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const lastHeardRef = useRef<{ text: string; at: number }>({ text: "", at: 0 });
  const sleepTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const interimWakeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const autoScrollSpeedRef = useRef(0);
  autoScrollSpeedRef.current = autoScrollSpeed;

  const pauseRecognitionRef = useRef<(on: boolean) => void>(() => {});
  const manualStartRef = useRef<() => void>(() => {});
  const stopAndLockRecognitionRef = useRef<() => void>(() => {});
  const callbacksRef = useRef({ onNavigateTab, onOpenAIChat, onOpenSettings, onGoBack });
  callbacksRef.current = { onNavigateTab, onOpenAIChat, onOpenSettings, onGoBack };

  const updateVoiceLang = useCallback((next: VoiceLang) => {
    setVoiceLang(next);
    try {
      localStorage.setItem(VOICE_LANG_KEY, next);
    } catch {}
  }, []);

  // Passively query microphone permission on mount (NEVER ambushes the user with a popup on load)
  useEffect(() => {
    if (!active || typeof navigator === "undefined") return;
    const hasSpeech =
      typeof window !== "undefined" &&
      Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
    const hasMedia = Boolean(navigator.mediaDevices?.getUserMedia);
    if (!hasSpeech && !hasMedia) {
      dispatchMic({ type: "INIT_PERMISSION", permissionState: "unsupported" });
      return;
    }

    let cancelled = false;
    let statusObj: PermissionStatus | null = null;
    const onPermChange = () => {
      if (cancelled || !statusObj) return;
      const mapped: MicPermissionState =
        statusObj.state === "granted"
          ? "granted"
          : statusObj.state === "denied"
            ? "denied"
            : "prompt";
      dispatchMic({ type: "INIT_PERMISSION", permissionState: mapped });
    };

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "microphone" as PermissionName })
        .then((status) => {
          if (cancelled) return;
          statusObj = status;
          onPermChange();
          status.addEventListener?.("change", onPermChange);
        })
        .catch(() => {
          if (!cancelled) {
            dispatchMic({ type: "INIT_PERMISSION", permissionState: "prompt" });
          }
        });
    } else {
      dispatchMic({ type: "INIT_PERMISSION", permissionState: "prompt" });
    }

    return () => {
      cancelled = true;
      statusObj?.removeEventListener?.("change", onPermChange);
    };
  }, [active]);

  // Smooth continuous slow-scroll loop (requestAnimationFrame) for motor accessibility
  useEffect(() => {
    if (autoScrollSpeed === 0) return;
    let rafId = 0;
    let lastTs = performance.now();
    let remainder = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      remainder += autoScrollSpeed * dt;
      const wholePx = remainder > 0 ? Math.floor(remainder) : Math.ceil(remainder);
      if (wholePx !== 0) {
        remainder -= wholePx;
        const target = getActiveScrollTarget();
        if (target instanceof HTMLElement) {
          const prev = target.scrollTop;
          target.scrollTop += wholePx;
          const atBottom =
            autoScrollSpeed > 0 && target.scrollTop === prev && prev + target.clientHeight >= target.scrollHeight - 2;
          const atTop = autoScrollSpeed < 0 && target.scrollTop <= 0;
          if (atBottom || atTop) {
            setAutoScrollSpeed(0);
            setReply(atBottom ? "Đã cuộn tới cuối bài học." : "Đã cuộn lên đầu bài học.");
            return;
          }
        } else {
          const prev = window.scrollY;
          window.scrollBy(0, wholePx);
          const atBottom =
            autoScrollSpeed > 0 &&
            window.scrollY === prev &&
            prev + window.innerHeight >= document.documentElement.scrollHeight - 2;
          const atTop = autoScrollSpeed < 0 && window.scrollY <= 0;
          if (atBottom || atTop) {
            setAutoScrollSpeed(0);
            setReply(atBottom ? "Đã cuộn tới cuối bài học." : "Đã cuộn lên đầu bài học.");
            return;
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    // Stop auto-scroll cleanly if user manually drags/wheels
    const stopOnWheel = () => setAutoScrollSpeed(0);
    window.addEventListener("wheel", stopOnWheel, { passive: true, once: true });
    window.addEventListener("touchmove", stopOnWheel, { passive: true, once: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", stopOnWheel);
      window.removeEventListener("touchmove", stopOnWheel);
    };
  }, [autoScrollSpeed]);

  // Stop auto-scroll when switching tabs so the new page starts cleanly at top
  useEffect(() => {
    setAutoScrollSpeed(0);
  }, [activeTab]);

  const stopSpeakingNow = useCallback(() => {
    stopSpeaking();
    speakingRef.current = false;
    cooldownUntilRef.current = Date.now() + 300;
    pauseRecognitionRef.current(false);
    setPhase((p) => (p === "speaking" ? "sleep" : p));
  }, []);

  const stayAwake = useCallback(() => {
    awakeUntilRef.current = Date.now() + AWAKE_MS;
    clearTimeout(sleepTimerRef.current);
    sleepTimerRef.current = setTimeout(() => {
      if (!busyRef.current && !speakingRef.current) {
        setPhase("sleep");
      }
    }, AWAKE_MS);
    setPhase("awake");
  }, []);

  // Speak response with strict microphone mute + echo cooldown so AI NEVER triggers itself
  const say = useCallback(async (text: string, speakInEnglish = false) => {
    if (!text.trim()) return;
    setReply(text);
    speakingRef.current = true;
    setPhase("speaking");
    pauseRecognitionRef.current(true);
    try {
      const cleaned = cleanForSpeech(text);
      if (speakInEnglish) {
        const ok = await speakEn(cleaned).catch(() => false);
        if (!ok) await speakVi(cleaned).catch(() => false);
      } else {
        await speakVi(cleaned).catch(() => false);
      }
    } finally {
      speakingRef.current = false;
      cooldownUntilRef.current = Date.now() + ECHO_COOLDOWN_MS;
      setTimeout(() => {
        if (!speakingRef.current) {
          pauseRecognitionRef.current(false);
        }
      }, ECHO_COOLDOWN_MS);
    }
  }, []);

  const handleUtterance = useCallback(
    async (alternatives: string[], gramText = "") => {
      clearTimeout(interimWakeTimerRef.current);
      const cleanedAlts = alternatives.map((s) => s.trim()).filter(Boolean);
      const cleanRaw = cleanedAlts[0] || "";
      const cleanGram = gramText.replace(/\[unk\]/g, " ").replace(/\s+/g, " ").trim();
      if (!cleanRaw && !cleanGram) return;

      // Hard echo & busy guards
      if (busyRef.current || speakingRef.current || Date.now() < cooldownUntilRef.current) return;

      // Deduplicate repeated engine results within 1.5s
      const dedupeKey = fold(cleanRaw || cleanGram);
      if (!dedupeKey) return;
      if (lastHeardRef.current.text === dedupeKey && Date.now() - lastHeardRef.current.at < 1500) return;

      // If slow auto-scroll is actively running, allow immediate stop / speed control WITHOUT repeating the wake word
      if (autoScrollSpeedRef.current !== 0) {
        const direct = matchActiveScrollCommand(cleanRaw || cleanGram);
        if (direct) {
          lastHeardRef.current = { text: dedupeKey, at: Date.now() };
          setHeard(cleanRaw || cleanGram);
          const enMode = voiceLangRef.current === "en-US" || isLikelyEnglish(cleanRaw);
          if (direct === "stop") {
            setAutoScrollSpeed(0);
            setReply(enMode ? "Stopped scrolling." : "Đã dừng cuộn bài học.");
          } else if (direct === "slower") {
            setAutoScrollSpeed((cur) => {
              const sign = cur < 0 ? -1 : 1;
              return sign * Math.max(MIN_SLOW_SCROLL_PX_PER_SEC, Math.abs(cur) - 8);
            });
            setReply(enMode ? "Scrolling slower." : "Đã giảm tốc độ cuộn chậm hơn.");
          } else if (direct === "faster") {
            setAutoScrollSpeed((cur) => {
              const sign = cur < 0 ? -1 : 1;
              return sign * Math.min(MAX_SLOW_SCROLL_PX_PER_SEC, Math.abs(cur) + 10);
            });
            setReply(enMode ? "Scrolling faster." : "Đã tăng tốc độ cuộn nhanh hơn.");
          }
          return;
        }
      }

      // STRICT WAKE-FIRST CHECK across ALL 5 speech alternatives
      const wasAwake = Date.now() < awakeUntilRef.current;
      const wakeFromFree = cleanedAlts.length > 0 ? afterWakeAlternatives(cleanedAlts) : null;
      const wakeFromGram = cleanGram ? afterWakeGrammar(cleanGram) : null;

      let cmd = "";
      let raw = "";
      if (wakeFromFree) {
        cmd = wakeFromFree.cmd;
        raw = wakeFromFree.raw;
      } else if (wakeFromGram) {
        cmd = wakeFromGram.cmd;
        raw = cleanRaw.split(/\s+/).slice(wakeFromGram.n).join(" ") || wakeFromGram.cmd;
      } else if (wasAwake) {
        cmd = cleanCommand(cleanRaw || cleanGram);
        raw = cleanRaw || cleanGram;
      } else {
        // Sleeping & user did NOT call "Này SmartStudy" / "Này Smart" / "Hey SmartStudy" / "Hey Smart": ignore completely!
        return;
      }

      lastHeardRef.current = { text: dedupeKey, at: Date.now() };
      busyRef.current = true;
      setShowGuide(false);
      setPartial("");
      setHeard(raw || cleanRaw || cleanGram);

      const currentLang = voiceLangRef.current;
      const preferEn = currentLang === "en-US" || (raw ? isLikelyEnglish(raw) : false);

      let keepAwake = false;
      try {
        // 1. Bare wake call ("Này SmartStudy" / "Này Smart" / "Hey SmartStudy" / "Hey Smart"):
        //    Wake up cleanly and open the active listening window!
        if (!cmd && raw.split(/\s+/).filter(Boolean).length < 2) {
          keepAwake = true;
          await say(
            preferEn ? "I'm listening! What would you like to open or ask?" : "Mình nghe đây! Bạn muốn mở mục nào hay hỏi bài gì?",
            preferEn,
          );
        } else if (isGoodbye(cmd) || isGoodbye(raw)) {
          awakeUntilRef.current = 0;
          setAutoScrollSpeed(0);
          await say(preferEn ? "Goodbye! Call me anytime." : "Tạm biệt bạn nhé!", preferEn);
          setPhase("sleep");
          return;
        } else {
          // 2. Try structured app / scroll / language / accessibility command first
          const cmdResult = runVoiceCommand(cmd || raw, {
            lang: currentLang,
            onNavigateTab: callbacksRef.current.onNavigateTab,
            onOpenAIChat: callbacksRef.current.onOpenAIChat,
            onOpenSettings: callbacksRef.current.onOpenSettings,
            onGoBack: callbacksRef.current.onGoBack,
            onSwitchLang: (nextLang) => {
              updateVoiceLang(nextLang);
              return nextLang === "en-US"
                ? "Switched to English mode. Call Hey Smart whenever you need help."
                : "Đã chuyển sang tiếng Việt. Khi cần bạn cứ gọi nhé.";
            },
            onStartSlowScroll: (dir) => {
              setAutoScrollSpeed(dir * DEFAULT_SLOW_SCROLL_PX_PER_SEC);
              if (preferEn) {
                return dir > 0
                  ? "Scrolling slowly. Say stop scrolling whenever you want to pause."
                  : "Scrolling up slowly.";
              }
              return dir > 0
                ? "Đang cuộn chậm bài học. Khi cần dừng bạn cứ nói dừng cuộn nhé."
                : "Đang cuộn chậm lên trên.";
            },
            onAdjustSlowScroll: (delta) => {
              setAutoScrollSpeed((cur) => {
                const base = cur === 0 ? DEFAULT_SLOW_SCROLL_PX_PER_SEC : Math.abs(cur);
                const sign = cur < 0 ? -1 : 1;
                const next = Math.max(MIN_SLOW_SCROLL_PX_PER_SEC, Math.min(MAX_SLOW_SCROLL_PX_PER_SEC, base + delta));
                return sign * next;
              });
              if (preferEn) return delta < 0 ? "Scrolling slower." : "Scrolling faster.";
              return delta < 0 ? "Đã cuộn chậm hơn." : "Đã cuộn nhanh hơn.";
            },
            onStopSlowScroll: () => {
              setAutoScrollSpeed(0);
              return preferEn ? "Stopped scrolling." : "Đã dừng cuộn bài học.";
            },
            onStopAllAudio: () => {
              stopSpeaking();
              setAutoScrollSpeed(0);
              setReply(preferEn ? "Stopped reading." : "Đã dừng đọc.");
              return "";
            },
          });

          if (cmdResult !== null) {
            if (cmdResult) {
              const replyIsEn = isLikelyEnglish(cmdResult);
              await say(cmdResult, replyIsEn);
            }
          } else if (raw.split(/\s+/).filter(Boolean).length < 2) {
            keepAwake = true;
            await say(
              preferEn ? "I didn't catch that clearly. Please say it again." : "Mình chưa nghe rõ, bạn nói lại giúp mình nhé.",
              preferEn,
            );
          } else {
            // 3. Study question -> automatic context-aware AI answer + bilingual read aloud
            setPhase("thinking");
            setReply(preferEn ? "Thinking of the answer…" : "Đang tìm câu trả lời cho bạn…");
            const ans = await answerStudyQuestion(raw, preferEn);
            await say(ans.text, ans.isEn);
          }
        }

        if (keepAwake) {
          stayAwake();
        } else {
          awakeUntilRef.current = 0;
          clearTimeout(sleepTimerRef.current);
          setPhase("sleep");
        }
      } finally {
        busyRef.current = false;
      }
    },
    [say, stayAwake, updateVoiceLang],
  );

  const handleUtteranceRef = useRef(handleUtterance);
  handleUtteranceRef.current = handleUtterance;

  // Main speech recognition lifecycle: STRICTLY governed by the Mic Permission FSM.
  // Never auto-starts or spams permission popups when permission is ungranted or dismissed.
  useEffect(() => {
    if (!active) {
      setPhase("idle");
      setPartial("");
      setShowGuide(false);
      setAutoScrollSpeed(0);
      stopSpeaking();
      return;
    }

    let disposed = false;
    let cleanupEngine = () => {};

    const SpeechRecognitionCtor =
      typeof window !== "undefined"
        ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        : null;

    if (SpeechRecognitionCtor) {
      setEngineLabel("web");
      let rec: any = null;
      let isPausedBySpeech = false;
      let stoppedByDismiss = false;
      let restartTimer: ReturnType<typeof setTimeout> | undefined;
      let retryDelay = 450;

      const clearRestart = () => {
        if (restartTimer) {
          clearTimeout(restartTimer);
          restartTimer = undefined;
        }
      };

      const abortRec = () => {
        clearRestart();
        clearTimeout(interimWakeTimerRef.current);
        if (rec) {
          try {
            rec.onstart = null;
            rec.onend = null;
            rec.onerror = null;
            rec.onresult = null;
            rec.abort();
          } catch {}
          rec = null;
        }
      };

      const startWebRec = () => {
        if (disposed || isPausedBySpeech || stoppedByDismiss) return;
        clearRestart();
        try {
          abortRec();
          const r = new SpeechRecognitionCtor();
          rec = r;
          r.lang = voiceLang;
          r.continuous = true;
          r.interimResults = true;
          r.maxAlternatives = 5;

          r.onstart = () => {
            if (disposed || stoppedByDismiss) return;
            retryDelay = 450;
            dispatchMic({ type: "INIT_PERMISSION", permissionState: "granted" });
            setPhase((prev) => (prev === "awake" || prev === "thinking" || prev === "speaking" ? prev : "sleep"));
          };

          r.onresult = (event: any) => {
            if (disposed || isPausedBySpeech || stoppedByDismiss || speakingRef.current || Date.now() < cooldownUntilRef.current) return;
            const interimAlts: string[] = [];
            const finalAlts: string[] = [];
            let hasFinal = false;

            for (let i = event.resultIndex; i < event.results.length; i++) {
              const res = event.results[i];
              const altCount = Math.min(5, res.length || 1);
              if (res.isFinal) {
                hasFinal = true;
                for (let a = 0; a < altCount; a++) {
                  const t = String(res[a]?.transcript || "").trim();
                  if (!t) continue;
                  finalAlts[a] = finalAlts[a] ? `${finalAlts[a]} ${t}` : t;
                }
              } else {
                for (let a = 0; a < altCount; a++) {
                  const t = String(res[a]?.transcript || "").trim();
                  if (!t) continue;
                  interimAlts[a] = interimAlts[a] ? `${interimAlts[a]} ${t}` : t;
                }
              }
            }

            if (hasFinal && finalAlts.some(Boolean)) {
              clearTimeout(interimWakeTimerRef.current);
              setPartial("");
              void handleUtteranceRef.current(finalAlts.filter(Boolean));
              return;
            }

            const topInterim = interimAlts[0] || "";
            if (!topInterim) return;

            if (Date.now() < awakeUntilRef.current || autoScrollSpeedRef.current !== 0) {
              setPartial(topInterim);
              return;
            }

            const interimWake = afterWakeAlternatives(interimAlts.filter(Boolean));
            if (interimWake) {
              setPartial(topInterim);
              clearTimeout(interimWakeTimerRef.current);
              if (!interimWake.cmd) {
                const snapshot = interimAlts.filter(Boolean);
                interimWakeTimerRef.current = setTimeout(() => {
                  if (!disposed && !stoppedByDismiss && !busyRef.current && !speakingRef.current && Date.now() >= awakeUntilRef.current) {
                    void handleUtteranceRef.current(snapshot);
                  }
                }, INTERIM_WAKE_SETTLE_MS);
              }
            }
          };

          r.onerror = (event: any) => {
            if (disposed) return;
            const code = event?.error;
            if (code === "not-allowed" || code === "service-not-allowed") {
              // FSM Law: stop background retries immediately and NEVER auto-spam popup!
              stoppedByDismiss = true;
              abortRec();
              dispatchMic({ type: "AUTO_PERMISSION_ERROR" });
              setPhase("idle");
              return;
            }
            if (code === "audio-capture") {
              stoppedByDismiss = true;
              abortRec();
              setPhase("error");
              setReply("Không tìm thấy micro trên thiết bị này.");
              return;
            }
            if (code === "no-speech" || code === "aborted") {
              return;
            }
            retryDelay = Math.min(4000, retryDelay * 1.5);
          };

          r.onend = () => {
            if (disposed || isPausedBySpeech || stoppedByDismiss) return;
            if (!canAutoStartHandsFree(micFsmRef.current)) return;
            clearRestart();
            restartTimer = setTimeout(() => {
              if (!disposed && !isPausedBySpeech && !stoppedByDismiss && canAutoStartHandsFree(micFsmRef.current)) {
                startWebRec();
              }
            }, retryDelay);
          };

          r.start();
        } catch {
          // Do NOT attach capture-phase window pointerdown traps! Stay calmly idle until user clicks Mic pill.
          stoppedByDismiss = true;
          abortRec();
          setPhase("idle");
        }
      };

      pauseRecognitionRef.current = (pause: boolean) => {
        isPausedBySpeech = pause;
        clearRestart();
        clearTimeout(interimWakeTimerRef.current);
        if (pause) {
          abortRec();
        } else if (!disposed && !stoppedByDismiss && canAutoStartHandsFree(micFsmRef.current)) {
          startWebRec();
        }
      };

      stopAndLockRecognitionRef.current = () => {
        stoppedByDismiss = true;
        isPausedBySpeech = true;
        abortRec();
      };

      manualStartRef.current = () => {
        stoppedByDismiss = false;
        isPausedBySpeech = false;
        setReply("");
        setPhase("loading");
        startWebRec();
      };

      // ONLY auto-start hands-free listening if permission is already 'granted' and not dismissed
      if (canAutoStartHandsFree(micFsmRef.current)) {
        setPhase("loading");
        startWebRec();
      } else {
        setPhase("idle");
      }

      cleanupEngine = () => {
        stoppedByDismiss = true;
        abortRec();
      };
    } else {
      // Fallback: offline Vosk (Electron / Firefox / Android WebView)
      setEngineLabel("vosk");
      let stopVosk = () => {};
      let muteVosk = (_on: boolean) => {};

      const startVosk = () => {
        setPhase("loading");
        import("../../lib/voice/vosk")
          .then((v) =>
            v.listen(
              (free, gram) => {
                if (disposed) return;
                setPartial("");
                void handleUtteranceRef.current([free], gram);
              },
              (p) => {
                if (!disposed && Date.now() < awakeUntilRef.current) setPartial(p);
              },
              undefined,
              wakeGrammar(screenWords()),
            ),
          )
          .then((listener) => {
            if (disposed) {
              listener.stop();
              return;
            }
            stopVosk = listener.stop;
            muteVosk = listener.mute;
            pauseRecognitionRef.current = (pause) => muteVosk(pause);
            dispatchMic({ type: "INIT_PERMISSION", permissionState: "granted" });
            setPhase("sleep");
          })
          .catch((e: Error) => {
            if (disposed) return;
            if (e?.name === "NotAllowedError") {
              dispatchMic({ type: "AUTO_PERMISSION_ERROR" });
              setPhase("idle");
            } else {
              setPhase("error");
              setReply("Chưa bật được micro trên thiết bị này.");
            }
          });
      };

      stopAndLockRecognitionRef.current = () => {
        stopVosk();
      };

      manualStartRef.current = () => {
        stopVosk();
        startVosk();
      };

      if (canAutoStartHandsFree(micFsmRef.current)) {
        startVosk();
      } else {
        setPhase("idle");
      }

      cleanupEngine = () => {
        stopVosk();
      };
    }

    return () => {
      disposed = true;
      clearTimeout(sleepTimerRef.current);
      clearTimeout(interimWakeTimerRef.current);
      pauseRecognitionRef.current = () => {};
      manualStartRef.current = () => {};
      stopAndLockRecognitionRef.current = () => {};
      cleanupEngine();
      stopSpeaking();
    };
  }, [active, voiceLang, micFsm.permissionState === "granted" && !micFsm.dismissedThisSession]);

  // Explicit user click on "Bật quyền Micro ngay" inside the prompt card
  const handleRequestMicPermission = useCallback(async () => {
    if (micFsmRef.current.requesting) return;
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      dispatchMic({ type: "REQUEST_UNSUPPORTED" });
      return;
    }
    dispatchMic({ type: "REQUEST_START" });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Immediately release hardware mic tracks so the browser tab red dot never stays stuck
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {}
      });
      writeDismissedThisSession(false);
      dispatchMic({ type: "REQUEST_GRANTED" });
      manualStartRef.current();
    } catch (err: any) {
      const name = err?.name || "";
      if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        setPhase("error");
        setReply("Không tìm thấy micro trên thiết bị này.");
        dispatchMic({ type: "DISMISS_PROMPT" });
      } else {
        // NotAllowedError / PermissionDeniedError -> show calm 2-step browser instructions
        dispatchMic({ type: "REQUEST_DENIED" });
      }
    }
  }, []);

  // Dismiss popup/card permanently for the session (X click OR Escape key)
  const handleDismissCard = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    awakeUntilRef.current = 0;
    clearTimeout(sleepTimerRef.current);
    clearTimeout(interimWakeTimerRef.current);
    setShowGuide(false);
    setAutoScrollSpeed(0);
    setPartial("");
    stopSpeaking();
    speakingRef.current = false;

    if (micFsmRef.current.promptVisible || micFsmRef.current.permissionState !== "granted" || phase === "error") {
      writeDismissedThisSession(true);
      dispatchMic({ type: "DISMISS_PROMPT" });
      stopAndLockRecognitionRef.current();
      setPhase("idle");
      setReply("");
    } else {
      setPhase("sleep");
    }
  }, [phase]);

  const isEn = voiceLang === "en-US";
  const isScrolling = autoScrollSpeed !== 0;
  const isCardOpen =
    micFsm.promptVisible ||
    showGuide ||
    phase === "awake" ||
    phase === "thinking" ||
    phase === "speaking" ||
    phase === "error" ||
    isScrolling;

  // Phase 4.1 + Phase 7 A11Y: Pressing Escape closes the popup/card immediately and cleanly
  useEffect(() => {
    if (!isCardOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleDismissCard();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCardOpen, handleDismissCard]);

  if (!active || !voicePanel) return null;

  // Short, clean header copy that NEVER truncates mid-word ("giọ...")
  const cardHeaderTitle = micFsm.promptVisible
    ? micFsm.permissionState === "denied"
      ? isEn
        ? "Microphone Blocked"
        : "Micro đang bị chặn"
      : micFsm.permissionState === "unsupported"
        ? isEn
          ? "Mic Unavailable"
          : "Thiết bị chưa hỗ trợ"
        : isEn
          ? "Allow Microphone"
          : "Cấp quyền Micro"
    : phase === "error"
      ? isEn
        ? "Voice Assistant"
        : "Trợ lý giọng nói"
      : phase === "thinking"
        ? isEn
          ? "Thinking…"
          : "Đang tìm câu trả lời…"
        : phase === "speaking"
          ? isEn
            ? "Replying…"
            : "Đang đọc câu trả lời…"
          : phase === "awake"
            ? isEn
              ? "Listening…"
              : "Đang nghe lệnh…"
            : isScrolling
              ? `${isEn ? "Slow scroll" : "Cuộn chậm"} (${Math.abs(autoScrollSpeed)} px/s)`
              : isEn
                ? "Voice Assistant"
                : "Trợ lý giọng nói";

  const pillStatusText =
    micFsm.permissionState !== "granted" || phase === "idle"
      ? isEn
        ? "Voice Assistant"
        : "Trợ lý giọng nói"
      : phase === "loading"
        ? isEn
          ? "Starting voice…"
          : "Đang bật trợ lý…"
        : isEn
          ? 'Say "Hey Smart"'
          : 'Gọi "Này Smart"';

  const handleTapPill = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (phase === "speaking") {
      stopSpeakingNow();
      return;
    }
    if (phase === "loading" || busyRef.current) return;

    // Explicit user click on Mic trigger: if permission is not granted, open the permission prompt on-demand
    if (micFsm.permissionState !== "granted") {
      dispatchMic({ type: "EXPLICIT_VOICE_TRIGGER" });
      return;
    }

    // If permission is granted but recognition was paused after a prior dismiss, resume cleanly
    if (phase === "idle" || phase === "error") {
      writeDismissedThisSession(false);
      dispatchMic({ type: "REQUEST_GRANTED" });
      manualStartRef.current();
      return;
    }

    setShowGuide((v) => !v);
  };

  return (
    <div
      data-voice-panel
      data-voice-engine={engineLabel}
      data-open={isCardOpen || undefined}
      role={isCardOpen ? "dialog" : "status"}
      aria-label={cardHeaderTitle}
      aria-live={isCardOpen ? undefined : "polite"}
      className={`fixed bottom-20 left-3 z-[250] md:bottom-4 text-[#134e4a] ${
        isCardOpen
          ? "ss-popup-origin w-[min(23rem,calc(100vw-1.5rem))] rounded-3xl border border-[#b2ebe2] bg-white/96 p-3.5 shadow-xl backdrop-blur"
          : ""
      }`}
    >
      <div className="flex items-center gap-2 text-xs font-bold">
        <button
          type="button"
          onClick={handleTapPill}
          aria-label={isCardOpen ? cardHeaderTitle : pillStatusText}
          title={
            micFsm.permissionState !== "granted"
              ? isEn
                ? "Tap to enable voice commands"
                : "Bấm để bật trợ lý giọng nói"
              : isEn
                ? 'Call "Hey SmartStudy" or "Hey Smart" to wake the assistant'
                : 'Gọi "Này SmartStudy" hoặc "Này Smart" để kích hoạt'
          }
          className={`relative flex shrink-0 items-center gap-2 rounded-full cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:ring-offset-2 ${
            isCardOpen
              ? "h-9 w-9 justify-center bg-[#e6f6f2]"
              : "h-11 border border-[#b2ebe2] bg-white/95 px-3.5 shadow-lg backdrop-blur hover:bg-[#f0fdfa]"
          }`}
        >
          {micFsm.permissionState === "denied" || phase === "error" ? (
            <MicOff className="relative h-4 w-4 text-rose-600 shrink-0" aria-hidden="true" />
          ) : (
            <Mic
              className={`relative h-4 w-4 shrink-0 ${
                phase === "awake" || phase === "speaking" || isScrolling ? "text-[#0f766e]" : "text-slate-600"
              }`}
              aria-hidden="true"
            />
          )}
          {!isCardOpen && (
            <span className="hidden sm:inline whitespace-nowrap text-slate-800">{pillStatusText}</span>
          )}
        </button>

        {isCardOpen && (
          <div className="flex flex-1 items-center gap-2 min-w-0">
            <span className="text-[13px] font-extrabold text-slate-900 leading-snug whitespace-nowrap">
              {cardHeaderTitle}
            </span>
            {(phase === "awake" || phase === "speaking") && (
              <VoiceEqualizer
                bars={4}
                className="text-[#0f766e] shrink-0"
                label={phase === "speaking" ? "Đang đọc câu trả lời" : "Đang nghe lệnh"}
              />
            )}
          </div>
        )}

        {engineLabel === "web" && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              updateVoiceLang(isEn ? "vi-VN" : "en-US");
            }}
            aria-label={isEn ? "Switch voice recognition to Vietnamese" : "Chuyển nhận giọng nói sang tiếng Anh"}
            title={isEn ? "Đang nghe tiếng Anh (bấm để đổi sang Tiếng Việt)" : "Đang nghe tiếng Việt (bấm để đổi sang English)"}
            className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full border px-2 text-[11px] font-extrabold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f766e] ${
              isCardOpen
                ? "border-[#b2ebe2] bg-[#f0fdfa] text-[#134e4a] hover:bg-[#ccfbf1]"
                : "border-[#b2ebe2] bg-white/95 text-[#134e4a] shadow-sm hover:bg-[#f0fdfa]"
            }`}
          >
            <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{isEn ? "EN" : "VI"}</span>
          </button>
        )}

        {phase === "speaking" && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              stopSpeakingNow();
            }}
            aria-label={isEn ? "Stop speaking" : "Dừng đọc"}
            title={isEn ? "Stop" : "Dừng đọc"}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-extrabold text-rose-700 hover:bg-rose-100 cursor-pointer whitespace-nowrap"
          >
            <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{isEn ? "Stop" : "Dừng"}</span>
          </button>
        )}

        {isCardOpen ? (
          <button
            type="button"
            aria-label="Đóng bảng trợ lý giọng nói"
            title="Đóng (Esc)"
            onClick={handleDismissCard}
            className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-600 hover:bg-[#f0fdfa] hover:text-slate-900 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f766e]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Ẩn nút trợ lý giọng nói"
            title="Ẩn trợ lý giọng nói"
            onClick={(e) => {
              e.stopPropagation();
              writeDismissedThisSession(true);
              dispatchMic({ type: "DISMISS_PROMPT" });
              stopAndLockRecognitionRef.current();
              setSupportProfile({ voiceAssistant: false });
            }}
            className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-500 shadow-sm hover:bg-rose-50 hover:text-rose-600 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f766e]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {isCardOpen && (
        <div className="mt-2.5 space-y-2.5 text-sm">
          {micFsm.promptVisible && (
            <div className="space-y-2.5">
              {micFsm.permissionState === "denied" ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-3 text-xs leading-relaxed text-amber-950 space-y-1.5">
                  <p className="font-bold">
                    {isEn
                      ? "Microphone access is currently blocked in your browser."
                      : "Trình duyệt đang chặn quyền truy cập Micro."}
                  </p>
                  <ol className="list-decimal pl-4 space-y-1 text-slate-700 font-medium">
                    <li>
                      {isEn
                        ? "Click the lock or settings icon on the browser address bar."
                        : "Bấm biểu tượng ổ khóa hoặc cài đặt bên trái thanh địa chỉ."}
                    </li>
                    <li>
                      {isEn
                        ? "Set Microphone to Allow, then reload the page."
                        : "Chuyển mục Micro sang Cho phép rồi tải lại trang."}
                    </li>
                  </ol>
                </div>
              ) : micFsm.permissionState === "unsupported" ? (
                <p className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 font-medium">
                  {isEn
                    ? "Your current browser does not support voice recognition. Please try Chrome or Edge."
                    : "Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói. Bạn có thể dùng Chrome hoặc Edge."}
                </p>
              ) : (
                <>
                  <p className="text-xs leading-relaxed text-slate-700 font-medium px-0.5">
                    {isEn
                      ? "Allow microphone access to navigate lessons, slow-scroll, or ask study questions hands-free."
                      : "Cấp quyền Micro để mở bài học, cuộn chậm hoặc hỏi bài nhanh bằng giọng nói."}
                  </p>
                  <button
                    type="button"
                    disabled={micFsm.requesting}
                    onClick={() => void handleRequestMicPermission()}
                    className="btn-base ss-btn-primary w-full min-h-[42px] rounded-xl px-4 py-2 font-extrabold cursor-pointer disabled:opacity-60"
                  >
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {micFsm.requesting
                        ? isEn
                          ? "Requesting…"
                          : "Đang xin quyền…"
                        : isEn
                          ? "Enable Microphone"
                          : "Bật quyền Micro ngay"}
                    </span>
                  </button>
                </>
              )}
            </div>
          )}

          {!micFsm.promptVisible && showGuide && phase === "sleep" && !isScrolling && (
            <div className="rounded-2xl border border-[#ccfbf1] bg-[#f0fdfa] p-2.5 text-xs leading-relaxed text-slate-700 space-y-1">
              <p className="font-extrabold text-[#134e4a]">
                {isEn
                  ? 'Call "Hey SmartStudy" or short "Hey Smart" first:'
                  : 'Gọi trước "Này SmartStudy" (hoặc ngắn gọn "Này Smart"):'}
              </p>
              <p>
                {isEn
                  ? '• "Hey Smart, open lessons" / "open map" / "slow scroll"'
                  : '• "Này Smart mở học bài" / "mở bản đồ" / "cuộn chậm"'}
              </p>
              <p>
                {isEn
                  ? '• "Hey Smart, explain Pythagoras theorem"'
                  : '• "Này SmartStudy giải thích định lý Pytago"'}
              </p>
              <p className="text-[11px] text-slate-500">
                {isEn
                  ? "Tip: Tap VI / EN above or say 'Switch to Vietnamese' anytime."
                  : 'Mẹo: Bấm VI / EN ở trên hoặc nói "Này Smart chuyển tiếng Anh" để thu giọng tiếng Anh.'}
              </p>
            </div>
          )}

          {!micFsm.promptVisible && (partial || heard) && phase !== "error" && !showGuide && (
            <p className="rounded-2xl bg-[#f0fdfa] px-3 py-1.5 text-xs text-slate-700">
              {isEn ? "You" : "Bạn"}: “{partial || heard}”
            </p>
          )}

          {!micFsm.promptVisible && reply && !showGuide && (
            <p className="max-h-36 overflow-y-auto whitespace-pre-line px-1 text-[13px] font-semibold leading-snug text-slate-800">
              {reply}
            </p>
          )}

          {isScrolling && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  setAutoScrollSpeed((cur) => {
                    const sign = cur < 0 ? -1 : 1;
                    return sign * Math.max(MIN_SLOW_SCROLL_PX_PER_SEC, Math.abs(cur) - 8);
                  })
                }
                className="btn-base min-h-[34px] rounded-xl border border-[#b2ebe2] bg-[#f0fdfa] px-2.5 text-xs font-bold text-[#134e4a] hover:bg-[#ccfbf1] cursor-pointer"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? "Slower" : "Chậm hơn"}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setAutoScrollSpeed((cur) => {
                    const sign = cur < 0 ? -1 : 1;
                    return sign * Math.min(MAX_SLOW_SCROLL_PX_PER_SEC, Math.abs(cur) + 10);
                  })
                }
                className="btn-base min-h-[34px] rounded-xl border border-[#b2ebe2] bg-[#f0fdfa] px-2.5 text-xs font-bold text-[#134e4a] hover:bg-[#ccfbf1] cursor-pointer"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? "Faster" : "Nhanh hơn"}</span>
              </button>
              <button
                type="button"
                onClick={() => setAutoScrollSpeed(0)}
                className="btn-base min-h-[34px] rounded-xl border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? "Stop" : "Dừng cuộn"}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
