// Hands-free Voice Assistant (active ONLY after the user has entered the app via Guest or Google sign-in;
// NEVER mounted on the auth/lobby screen).
// Strictly wake-first: the user must call "Này Smile" / "Hey Smile" / "Smile ơi"
// before waking up. Supports both Vietnamese (vi-VN) and English (en-US)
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
import { prepareSpeechText } from "../../lib/voice/bilingualTts";
import { stopAllAudio, unlockAudioOnUserGesture } from "../../lib/voice/audioCoordinator";
import {
  getScrollerViewportHeight,
  isAutoScrolling,
  scaleAutoSpeed,
  smoothScrollBy,
  smoothScrollToEdge,
  startAutoScroll,
  stopAutoScroll,
  subscribeAutoScroll,
} from "../../lib/voice/slowScroll";

export const ASK_AI_EVENT = "smartstudy:ask-ai";
export const PENDING_ASK_KEY = "smartstudy_pending_ask";
export const CHAT_FILL_EVENT = "smartstudy:chat-fill";
export const CHAT_SEND_EVENT = "smartstudy:chat-send";
export const CHAT_CLEAR_EVENT = "smartstudy:chat-clear";
export const CHAT_RESULT_EVENT = "smartstudy:chat-result";
export const CLOSE_MENUS_EVENT = "smartstudy:close-menus";
const PENDING_CHAT_FILL_KEY = "smartstudy_pending_chat_fill";
const PENDING_CHAT_SEND_KEY = "smartstudy_pending_chat_send";
const VOICE_LANG_KEY = "smartstudy_voice_lang";

export type VoiceLang = "vi-VN" | "en-US";

export interface VoiceControlProps {
  activeTab?: string;
  paused?: boolean;
  onNavigateTab?: (tabId: string) => void;
  onOpenAIChat?: () => void;
  onOpenSettings?: () => void;
  onOpenSupport?: () => void;
  onOpenHelp?: () => void;
  onOpenVoice?: () => void;
  onOpenTalkTool?: () => void;
  onGoBack?: () => void;
}

const AWAKE_MS = 18_000;
const HANDS_FREE_AWAKE_MS = 60_000;
const ECHO_COOLDOWN_MS = 450;
const INTERIM_WAKE_SETTLE_MS = 900;
const WATCHDOG_INTERVAL_MS = 5_000;
const BASE_RESTART_DELAY_MS = 300;
const MAX_RESTART_DELAY_MS = 3_000;

export function closeAllAppMenus(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CLOSE_MENUS_EVENT));
}

function isSpeechInterruptPhrase(alternatives: string[]): string | null {
  for (const alt of alternatives) {
    const folded = fold(alt);
    if (!folded) continue;
    if (
      /^(?:dung|dung lai|im di|thoi|im lang|dung doc|ngung doc|tat tieng|stop|stop reading|stop talking|be quiet)$/.test(
        folded,
      ) ||
      /\b(?:dung lai|im di|dung doc|ngung doc|tat tieng|stop reading|stop talking|be quiet)\b/.test(folded)
    ) {
      return alt.trim();
    }
  }
  return null;
}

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
  const isMenuTrigger = (el: Element) => {
    const popup = el.getAttribute("aria-haspopup");
    return popup === "menu" || popup === "true";
  };
  const scored = labelled.filter((x) => ` ${x.l} `.includes(` ${want} `) && (words.length >= 2 || shortLabel(x.l)));
  scored.sort(
    (a, b) =>
      Number(b.l === want) - Number(a.l === want) ||
      Number(isMenuTrigger(a.el)) - Number(isMenuTrigger(b.el)) ||
      a.l.length - b.l.length,
  );
  if (scored[0]) return scored[0].el;
  const hits = labelled
    .map((x) => ({ ...x, n: words.filter((w) => ` ${x.l} `.includes(` ${w} `)).length }))
    .filter((x) => x.n >= Math.max(1, Math.ceil(words.length / 2)) && (x.n >= 2 || shortLabel(x.l)))
    .sort(
      (a, b) =>
        b.n - a.n ||
        Number(isMenuTrigger(a.el)) - Number(isMenuTrigger(b.el)) ||
        a.l.length - b.l.length,
    );
  return hits[0]?.el ?? null;
}

interface ChatEventResult {
  action: "fill" | "send" | "clear";
  ok: boolean;
  reason?: string;
  text?: string;
}

function dispatchChatEvent(eventName: string, detail?: unknown): ChatEventResult | null {
  if (typeof window === "undefined") return null;
  let captured: ChatEventResult | null = null;
  const onResult = (ev: Event) => {
    captured = (ev as CustomEvent<ChatEventResult>).detail || null;
  };
  window.addEventListener(CHAT_RESULT_EVENT, onResult);
  try {
    window.dispatchEvent(new CustomEvent(eventName, { detail }));
  } finally {
    window.removeEventListener(CHAT_RESULT_EVENT, onResult);
  }
  return captured;
}

/** Extracts text after "viết" / "nhập" from the raw free-recognition string, keeping Vietnamese accents. */
function extractDictatedText(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) return "";
  const tokens = trimmed.split(/\s+/);
  const scanLimit = Math.min(tokens.length, 8);
  for (let i = 0; i < scanLimit; i += 1) {
    const folded = fold(tokens[i]);
    if (folded === "viet" || folded === "nhap") {
      return tokens
        .slice(i + 1)
        .join(" ")
        .replace(/^[,.:;!?-\s]+/, "")
        .trim();
    }
  }
  return "";
}

/** Direct section navigation map (Vietnamese + English) so voice works even when dropdown menus are closed. */
const SECTION_ROUTES: {
  patterns: RegExp[];
  tab?: string;
  action?: "ai-chat" | "settings" | "support" | "help" | "voice-overlay" | "talk-tool";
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
  {
    patterns: [/\b(?:go thay noi|bang giao tiep|type to speak|communication board)\b/],
    action: "talk-tool",
    labelVi: "Gõ thay nói",
    labelEn: "Type to Speak",
  },
  {
    patterns: [/\b(?:dieu khien bang giong noi|dieu khien giong noi|lenh giong noi|voice control|voice commands)\b/],
    action: "voice-overlay",
    labelVi: "Điều khiển bằng giọng nói",
    labelEn: "Voice Control",
  },
  {
    patterns: [/\b(?:ho tro hoc tap|che do ho tro|ho tro dac biet|learning support|accessibility)\b/],
    action: "support",
    labelVi: "Hỗ trợ học tập",
    labelEn: "Learning Support",
  },
  {
    patterns: [/\b(?:huong dan va phim tat|huong dan su dung|huong dan|phim tat|shortcuts|user guide)\b/],
    action: "help",
    labelVi: "Hướng dẫn",
    labelEn: "Guide",
  },
];

export interface CommandHandlers {
  lang?: VoiceLang;
  rawText?: string;
  onNavigateTab?: (tabId: string) => void;
  onOpenAIChat?: () => void;
  onOpenSettings?: () => void;
  onOpenSupport?: () => void;
  onOpenHelp?: () => void;
  onOpenVoice?: () => void;
  onOpenTalkTool?: () => void;
  onGoBack?: () => void;
  onSwitchLang?: (lang: VoiceLang) => string;
  onStartSlowScroll?: (direction: 1 | -1) => string;
  onScaleSlowScroll?: (factor: number) => string;
  onStopSlowScroll?: () => string;
  onStopAllAudio?: () => string;
  onShowHelp?: () => void;
  onHandsFreeCommand?: (opts?: { textOnly?: boolean }) => void;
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

  // 0.5. Voice command help ("có lệnh gì" / "trợ giúp")
  if (/\b(?:co lenh gi|nhung lenh gi|lenh nao|tro giup|huong dan lenh|xem lenh|danh sach lenh|what commands|voice help|help)\b/.test(said)) {
    handlers.onShowHelp?.();
    handlers.onHandsFreeCommand?.();
    return en ? "Opened the voice commands list." : "Mình đã mở danh sách lệnh giọng nói.";
  }

  // 1. Voice dictation & send/clear controls for AI Chat
  if (/^(?:viet|nhap)\b/.test(said)) {
    handlers.onHandsFreeCommand?.();
    const content = extractDictatedText(handlers.rawText || raw);
    closeAllAppMenus();
    handlers.onOpenAIChat?.();
    if (!content) {
      return en ? "What question would you like me to write?" : "Bạn muốn viết câu hỏi gì? Hãy nói viết rồi nội dung câu hỏi nhé.";
    }
    const res = dispatchChatEvent(CHAT_FILL_EVENT, content);
    if (!res) {
      try {
        sessionStorage.setItem(PENDING_CHAT_FILL_KEY, content);
      } catch {}
    }
    return en ? "Written to the question box. Say send now to submit." : "Đã viết vào ô câu hỏi. Nói gửi ngay để gửi nhé.";
  }

  if (/^(?:xoa het|xoa cau hoi|xoa o cau hoi|xoa chu|clear all|clear question|clear input)\b/.test(said)) {
    handlers.onHandsFreeCommand?.();
    try {
      sessionStorage.removeItem(PENDING_CHAT_FILL_KEY);
      sessionStorage.removeItem(PENDING_CHAT_SEND_KEY);
    } catch {}
    dispatchChatEvent(CHAT_CLEAR_EVENT);
    return en ? "Cleared the question box." : "Đã xoá ô câu hỏi.";
  }

  if (/^(?:gui ngay|gui di|gui cau hoi|gui|send now|send question|send)(?: (?:di|nhe|nha|nao|giup|cho minh))?$/.test(said)) {
    handlers.onHandsFreeCommand?.();
    const res = dispatchChatEvent(CHAT_SEND_EVENT);
    if (res && !res.ok && res.reason === "empty") {
      return en
        ? "The question box is empty. Say write followed by your question first."
        : "Ô câu hỏi đang trống, bạn nói viết rồi nội dung câu hỏi nhé.";
    }
    if (!res) {
      let pending = "";
      try {
        pending = sessionStorage.getItem(PENDING_CHAT_FILL_KEY) || "";
      } catch {}
      if (!pending.trim()) {
        return en
          ? "The question box is empty. Say write followed by your question first."
          : "Ô câu hỏi đang trống, bạn nói viết rồi nội dung câu hỏi nhé.";
      }
      try {
        sessionStorage.setItem(PENDING_CHAT_SEND_KEY, "1");
      } catch {}
      closeAllAppMenus();
      handlers.onOpenAIChat?.();
    }
    return en ? "Sent your question to the AI Assistant." : "Đã gửi câu hỏi cho Trợ lý AI.";
  }

  // 2. Stop ALL audio / stop scrolling immediately
  if (/^(?:im lang|dung doc|tat tieng|ngung doc|tat am thanh|stop reading|stop talking|be quiet|mute|silence)\b/.test(said)) {
    return handlers.onStopAllAudio ? handlers.onStopAllAudio() : (stopAllAudio(), stopSpeaking(), en ? "Stopped reading." : "Đã dừng đọc.");
  }
  if (
    /\b(?:dung cuon|ngung cuon|tat cuon|dung luot|ngung luot|dung lai|dung di|dung thoi|tam dung cuon|stop scrolling|stop scroll|pause scrolling)\b/.test(
      said,
    ) ||
    /^(?:dung|stop)$/.test(said)
  ) {
    stopAllAudio();
    stopSpeaking();
    handlers.onHandsFreeCommand?.({ textOnly: true });
    if (handlers.onStopSlowScroll) {
      return handlers.onStopSlowScroll();
    }
    stopAutoScroll("manual");
    return en ? "Stopped." : "Đã dừng lại.";
  }

  // 3. Slow continuous reading scroll (for students with motor disabilities)
  if (/\b(?:cuon len cham|luot len cham|tu cuon len|scroll up slowly|slow scroll up)\b/.test(said)) {
    handlers.onHandsFreeCommand?.({ textOnly: true });
    if (handlers.onStartSlowScroll) {
      return handlers.onStartSlowScroll(-1);
    }
    startAutoScroll(-1);
    return en ? "Scrolling up slowly. Say stop to pause." : "Mình đang cuộn lên từ từ, nói dừng lại để dừng.";
  }
  if (/\b(?:cuon cham hon|luot cham hon|cham hon|cham lai|giam toc do|scroll slower|slower|slow down)\b/.test(said)) {
    handlers.onHandsFreeCommand?.({ textOnly: isAutoScrolling() });
    if (handlers.onScaleSlowScroll) {
      return handlers.onScaleSlowScroll(1 / 1.5);
    }
    scaleAutoSpeed(1 / 1.5);
    return en ? "Scrolling slower." : "Đã cuộn chậm hơn.";
  }
  if (/\b(?:cuon nhanh hon|luot nhanh hon|nhanh hon|nhanh len|tang toc do|scroll faster|faster|speed up)\b/.test(said)) {
    handlers.onHandsFreeCommand?.({ textOnly: isAutoScrolling() });
    if (handlers.onScaleSlowScroll) {
      return handlers.onScaleSlowScroll(1.5);
    }
    scaleAutoSpeed(1.5);
    return en ? "Scrolling faster." : "Đã cuộn nhanh hơn.";
  }
  if (
    /\b(?:doc tu tu|tu cuon|cuon tu tu|doc tiep|cuon cham|luot cham|tu dong cuon|tu luot|luot bai hoc|cuon bai hoc|doc cuon cham|luot tu tu|scroll slowly|slow scroll|auto scroll|scroll down slowly)\b/.test(
      said,
    )
  ) {
    handlers.onHandsFreeCommand?.({ textOnly: true });
    if (handlers.onStartSlowScroll) {
      return handlers.onStartSlowScroll(1);
    }
    startAutoScroll(1);
    return en ? "Scrolling slowly. Say stop to pause." : "Mình đang cuộn từ từ, nói dừng lại để dừng.";
  }

  // 4. Smooth step & edge scrolling
  if (/\b(?:len dau bai|len dau trang|ve dau trang|ve dau bai|dau bai|dau trang|scroll to top|top of page|back to top)\b/.test(said)) {
    handlers.onHandsFreeCommand?.();
    smoothScrollToEdge("top", 1100);
    return en ? "Scrolled to the top." : "Đã lên đầu bài.";
  }
  if (/\b(?:xuong cuoi bai|xuong cuoi trang|cuoi trang|cuoi bai|scroll to bottom|bottom of page)\b/.test(said)) {
    handlers.onHandsFreeCommand?.();
    smoothScrollToEdge("bottom", 1100);
    return en ? "Scrolled to the bottom." : "Đã xuống cuối bài.";
  }
  if (/(?:^(?:cuon|luot|keo|di|truot) xuong|^xuong)\s+(?:mot\s+)?(?:xiu|chut|ti)\b/.test(said)) {
    handlers.onHandsFreeCommand?.();
    smoothScrollBy(Math.round(getScrollerViewportHeight() * 0.25), 800);
    return en ? "Scrolled down a little." : "Đã cuộn xuống một chút.";
  }
  if (/(?:^(?:cuon|luot|keo|di|truot) len|^len)\s+(?:mot\s+)?(?:xiu|chut|ti)\b/.test(said)) {
    handlers.onHandsFreeCommand?.();
    smoothScrollBy(-Math.round(getScrollerViewportHeight() * 0.25), 800);
    return en ? "Scrolled up a little." : "Đã cuộn lên một chút.";
  }
  if (/^(?:cuon|luot|keo|di|truot) xuong\b|^xuong(?: duoi)?$|^scroll down\b|^page down\b/.test(said)) {
    handlers.onHandsFreeCommand?.();
    smoothScrollBy(Math.round(getScrollerViewportHeight() * 0.6), 1200);
    return en ? "Scrolled down." : "Đã cuộn xuống.";
  }
  if (/^(?:cuon|luot|keo|di|truot) len\b|^len(?: tren)?$|^scroll up\b|^page up\b/.test(said)) {
    handlers.onHandsFreeCommand?.();
    smoothScrollBy(-Math.round(getScrollerViewportHeight() * 0.6), 1200);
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
    handlers.onHandsFreeCommand?.();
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
          closeAllAppMenus();
          handlers.onOpenSettings();
          return en ? `Opened ${label}.` : `Đã mở ${label}.`;
        }
        if (route.action === "ai-chat" && handlers.onOpenAIChat) {
          closeAllAppMenus();
          handlers.onOpenAIChat();
          return en ? `Opened ${label}.` : `Đã mở ${label}.`;
        }
        if (route.action === "talk-tool" && handlers.onOpenTalkTool) {
          closeAllAppMenus();
          handlers.onOpenTalkTool();
          return en ? `Opened ${label}.` : `Đã mở ${label}.`;
        }
        if (route.action === "voice-overlay" && (handlers.onOpenVoice || handlers.onShowHelp)) {
          closeAllAppMenus();
          if (handlers.onOpenVoice) handlers.onOpenVoice();
          else handlers.onShowHelp?.();
          return en ? `Opened ${label}.` : `Đã mở ${label}.`;
        }
        if (route.action === "support" && handlers.onOpenSupport) {
          closeAllAppMenus();
          handlers.onOpenSupport();
          return en ? `Opened ${label}.` : `Đã mở ${label}.`;
        }
        if (route.action === "help" && handlers.onOpenHelp) {
          closeAllAppMenus();
          handlers.onOpenHelp();
          return en ? `Opened ${label}.` : `Đã mở ${label}.`;
        }
        if (route.tab && handlers.onNavigateTab) {
          closeAllAppMenus();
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
      const popupAttr = el.getAttribute("aria-haspopup");
      const isMenuBtn = popupAttr === "menu" || popupAttr === "true";
      if (!isMenuBtn) closeAllAppMenus();
      el.click();
      if (!isMenuBtn) closeAllAppMenus();
      const short = (el.getAttribute("aria-label") || el.innerText || open[1]).trim().split("\n")[0].slice(0, 42);
      return en ? `Opened ${short}.` : `Đã mở ${short}.`;
    }
  }

  return null;
}

const cleanForSpeech = (s: string) => {
  const withoutCode = s
    .replace(/```[\s\S]*?```/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  return prepareSpeechText(withoutCode)
    .replace(/[*#_`\\|>~]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 480);
};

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
  onOpenSupport,
  onOpenHelp,
  onOpenVoice,
  onOpenTalkTool,
  onGoBack,
}: VoiceControlProps) {
  const { voiceAssistant, voicePanel } = useSupportProfile();
  const supportNeed = useSupportNeed();
  const [aiChatOpen, setAiChatOpen] = useState<boolean>(
    () => typeof document !== "undefined" && Boolean(document.getElementById("ai-mascot-chatbot-panel")),
  );
  const [aiChatMicBusy, setAiChatMicBusy] = useState<boolean>(false);

  useEffect(() => {
    const onChatState = (ev: Event) => {
      const detail = (ev as CustomEvent<{ open?: boolean; listening?: boolean }>).detail;
      setAiChatOpen(Boolean(detail?.open));
      setAiChatMicBusy(Boolean(detail?.listening));
    };
    window.addEventListener("smartstudy:chat-state", onChatState);
    return () => window.removeEventListener("smartstudy:chat-state", onChatState);
  }, []);

  const domChatOpen = typeof document !== "undefined" && Boolean(document.getElementById("ai-mascot-chatbot-panel"));
  const effectivelyPaused = paused && (!(aiChatOpen || domChatOpen) || aiChatMicBusy);
  const active = voiceAssistant && supportNeed !== "hearing" && !effectivelyPaused;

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

  const speakingGenRef = useRef(0);
  const micOpIdRef = useRef(0);
  const isMountedRef = useRef(true);
  const dialogCardRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      micOpIdRef.current += 1;
    };
  }, []);

  const pauseRecognitionRef = useRef<(on: boolean) => void>(() => {});
  const manualStartRef = useRef<() => void>(() => {});
  const stopAndLockRecognitionRef = useRef<() => void>(() => {});
  const callbacksRef = useRef({
    onNavigateTab,
    onOpenAIChat,
    onOpenSettings,
    onOpenSupport,
    onOpenHelp,
    onOpenVoice,
    onOpenTalkTool,
    onGoBack,
  });
  callbacksRef.current = {
    onNavigateTab,
    onOpenAIChat,
    onOpenSettings,
    onOpenSupport,
    onOpenHelp,
    onOpenVoice,
    onOpenTalkTool,
    onGoBack,
  };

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

  // Sync component state with slowScroll.ts continuous auto-scroll engine
  useEffect(() => {
    const unsubscribe = subscribeAutoScroll((st) => {
      setAutoScrollSpeed(st.active ? st.direction * st.speed : 0);
      if (!st.active && st.stopReason === "end-bottom") {
        setReply("Đã cuộn tới cuối bài học.");
      } else if (!st.active && st.stopReason === "end-top") {
        setReply("Đã cuộn lên đầu bài học.");
      }
    });
    return () => {
      unsubscribe();
      stopAutoScroll("manual");
    };
  }, []);

  // Stop auto-scroll when switching tabs so the new page starts cleanly at top
  useEffect(() => {
    stopAutoScroll("manual");
  }, [activeTab]);

  const stopSpeakingNow = useCallback(() => {
    speakingGenRef.current += 1;
    stopAllAudio();
    stopSpeaking();
    speakingRef.current = false;
    cooldownUntilRef.current = Date.now() + 250;
    pauseRecognitionRef.current(false);
    setPhase((p) => (p === "speaking" ? (Date.now() < awakeUntilRef.current ? "awake" : "sleep") : p));
  }, []);

  const stopSpeakingNowRef = useRef(stopSpeakingNow);
  stopSpeakingNowRef.current = stopSpeakingNow;

  const stayAwake = useCallback((durationMs = AWAKE_MS) => {
    awakeUntilRef.current = Date.now() + durationMs;
    clearTimeout(sleepTimerRef.current);
    sleepTimerRef.current = setTimeout(() => {
      if (!busyRef.current && !speakingRef.current) {
        setPhase("sleep");
      }
    }, durationMs);
    setPhase("awake");
  }, []);

  // Speak response while keeping Web Speech running so "dừng / dừng lại / im đi / thôi" can interrupt TTS
  // immediately and recognition never drops after playback. Non-interrupt results are ignored via speakingRef.
  const say = useCallback(async (text: string, speakInEnglish = false) => {
    if (!text.trim()) return;
    setReply(text);
    const myGen = ++speakingGenRef.current;
    speakingRef.current = true;
    setPhase("speaking");
    pauseRecognitionRef.current(true);
    try {
      const cleaned = cleanForSpeech(text);
      const speakPromise = speakInEnglish
        ? speakEn(cleaned).then((ok) => (ok ? true : speakVi(cleaned).catch(() => false))).catch(() => false)
        : speakVi(cleaned).catch(() => false);
      const timeoutMs = Math.max(5000, Math.min(30000, cleaned.length * 170));
      await Promise.race([
        speakPromise,
        new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs)),
      ]);
    } finally {
      if (speakingGenRef.current === myGen) {
        speakingRef.current = false;
        cooldownUntilRef.current = Date.now() + ECHO_COOLDOWN_MS;
        pauseRecognitionRef.current(false);
      }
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

      // If slow auto-scroll is actively running, allow immediate stop / speed control WITHOUT repeating the wake word.
      // Replies are text-only while auto-scrolling so TTS never drowns out the student's voice.
      if (isAutoScrolling() || autoScrollSpeedRef.current !== 0) {
        const direct = matchActiveScrollCommand(cleanRaw || cleanGram);
        if (direct) {
          lastHeardRef.current = { text: dedupeKey, at: Date.now() };
          setHeard(cleanRaw || cleanGram);
          const enMode = voiceLangRef.current === "en-US" || isLikelyEnglish(cleanRaw);
          if (direct === "stop") {
            stopAutoScroll("manual");
            setReply(enMode ? "Stopped scrolling." : "Đã dừng lại.");
          } else if (direct === "slower") {
            const next = scaleAutoSpeed(1 / 1.5);
            setReply(enMode ? `Slower (${next} px/s).` : `Chậm hơn (${next} px/s).`);
          } else if (direct === "faster") {
            const next = scaleAutoSpeed(1.5);
            setReply(enMode ? `Faster (${next} px/s).` : `Nhanh hơn (${next} px/s).`);
          }
          stayAwake(HANDS_FREE_AWAKE_MS);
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
        // Sleeping & user did NOT call "Này Smile" / "Hey Smile": ignore completely!
        return;
      }

      lastHeardRef.current = { text: dedupeKey, at: Date.now() };
      busyRef.current = true;
      setShowGuide(false);
      setPartial("");
      setHeard(raw || cleanRaw || cleanGram);

      const currentLang = voiceLangRef.current;
      const preferEn = currentLang === "en-US" || (raw ? isLikelyEnglish(raw) : false);

      let keepAwakeMs = 0;
      let textOnlyReply = false;
      try {
        // 1. Bare wake call ("Này Smile" / "Hey Smile"):
        //    Wake up cleanly and open the active listening window!
        if (!cmd && raw.split(/\s+/).filter(Boolean).length < 2) {
          keepAwakeMs = AWAKE_MS;
          await say(
            preferEn ? "I'm listening! What would you like to open or ask?" : "Mình nghe đây! Bạn muốn mở mục nào hay hỏi bài gì?",
            preferEn,
          );
        } else if (isGoodbye(cmd) || isGoodbye(raw)) {
          awakeUntilRef.current = 0;
          stopAutoScroll("manual");
          await say(preferEn ? "Goodbye! Call me anytime." : "Tạm biệt bạn nhé!", preferEn);
          setPhase("sleep");
          return;
        } else {
          // 2. Try structured app / scroll / AI dictation / accessibility command first
          const cmdResult = runVoiceCommand(cmd || raw, {
            lang: currentLang,
            rawText: raw || cleanRaw,
            onNavigateTab: callbacksRef.current.onNavigateTab,
            onOpenAIChat: () => {
              closeAllAppMenus();
              setAiChatOpen(true);
              callbacksRef.current.onOpenAIChat?.();
            },
            onOpenSettings: callbacksRef.current.onOpenSettings,
            onOpenSupport: callbacksRef.current.onOpenSupport,
            onOpenHelp: callbacksRef.current.onOpenHelp,
            onOpenVoice: () => {
              closeAllAppMenus();
              setShowGuide(true);
              callbacksRef.current.onOpenVoice?.();
            },
            onOpenTalkTool: callbacksRef.current.onOpenTalkTool,
            onGoBack: callbacksRef.current.onGoBack,
            onShowHelp: () => {
              setShowGuide(true);
            },
            onHandsFreeCommand: (opts) => {
              keepAwakeMs = Math.max(keepAwakeMs, HANDS_FREE_AWAKE_MS);
              if (opts?.textOnly) textOnlyReply = true;
            },
            onSwitchLang: (nextLang) => {
              updateVoiceLang(nextLang);
              return nextLang === "en-US"
                ? "Switched to English mode. Call Hey Smile whenever you need help."
                : "Đã chuyển sang tiếng Việt. Khi cần bạn cứ gọi nhé.";
            },
            onStartSlowScroll: (dir) => {
              const st = startAutoScroll(dir);
              textOnlyReply = true;
              if (preferEn) {
                return dir > 0
                  ? `Scrolling slowly (${st.speed} px/s). Say stop to pause.`
                  : `Scrolling up slowly (${st.speed} px/s).`;
              }
              return dir > 0
                ? "Mình đang cuộn từ từ, nói dừng lại để dừng."
                : "Mình đang cuộn lên từ từ, nói dừng lại để dừng.";
            },
            onScaleSlowScroll: (factor) => {
              const next = scaleAutoSpeed(factor);
              if (isAutoScrolling()) textOnlyReply = true;
              if (preferEn) return factor < 1 ? `Slower (${next} px/s).` : `Faster (${next} px/s).`;
              return factor < 1 ? `Đã cuộn chậm hơn (${next} px/s).` : `Đã cuộn nhanh hơn (${next} px/s).`;
            },
            onStopSlowScroll: () => {
              stopAllAudio();
              stopSpeaking();
              stopAutoScroll("manual");
              textOnlyReply = true;
              return preferEn ? "Stopped." : "Đã dừng lại.";
            },
            onStopAllAudio: () => {
              stopAllAudio();
              stopSpeaking();
              stopAutoScroll("manual");
              textOnlyReply = true;
              setReply(preferEn ? "Stopped reading." : "Đã dừng đọc.");
              return "";
            },
          });

          if (cmdResult !== null) {
            if (cmdResult) {
              if (textOnlyReply || isAutoScrolling()) {
                // During auto-scroll, display concise text without blocking the mic with long TTS
                setReply(cmdResult);
              } else {
                const replyIsEn = isLikelyEnglish(cmdResult);
                await say(cmdResult, replyIsEn);
              }
            }
          } else if (raw.split(/\s+/).filter(Boolean).length < 2) {
            keepAwakeMs = Math.max(keepAwakeMs, AWAKE_MS);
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

        if (keepAwakeMs > 0) {
          stayAwake(keepAwakeMs);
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

  // Allow programmatic voice utterance dispatch for accessibility bridges & verification
  useEffect(() => {
    if (!active) return;
    const onSim = (ev: Event) => {
      const detail = (ev as CustomEvent<string | { text?: string; gram?: string }>).detail;
      const text = typeof detail === "string" ? detail : detail?.text || "";
      const gram = typeof detail === "object" && detail ? detail.gram || "" : "";
      if (text || gram) {
        void handleUtteranceRef.current(text ? [text] : [], gram);
      }
    };
    window.addEventListener("smartstudy:voice-sim", onSim);
    return () => window.removeEventListener("smartstudy:voice-sim", onSim);
  }, [active]);

  // Main speech recognition lifecycle: STRICTLY governed by the Mic Permission FSM.
  // Never auto-starts or spams permission popups when permission is ungranted or dismissed.
  useEffect(() => {
    if (!active) {
      setPhase("idle");
      setPartial("");
      setShowGuide(false);
      stopAutoScroll("manual");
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
      let stoppedByUser = false;
      let isRecognizing = false;
      let isStarting = false;
      let startAttemptAt = 0;
      let lastActivityAt = Date.now();
      let restartTimer: ReturnType<typeof setTimeout> | undefined;
      let watchdogTimer: ReturnType<typeof setInterval> | undefined;
      let retryDelay = BASE_RESTART_DELAY_MS;

      const clearRestart = () => {
        if (restartTimer) {
          clearTimeout(restartTimer);
          restartTimer = undefined;
        }
      };

      const abortRec = () => {
        clearRestart();
        clearTimeout(interimWakeTimerRef.current);
        isStarting = false;
        isRecognizing = false;
        if (rec) {
          const prev = rec;
          rec = null;
          try {
            prev.onstart = null;
            prev.onend = null;
            prev.onerror = null;
            prev.onresult = null;
            prev.abort();
          } catch {}
        }
      };

      const scheduleRestart = (delayOverride?: number) => {
        if (disposed || stoppedByUser || !canAutoStartHandsFree(micFsmRef.current)) return;
        if (isRecognizing || isStarting) return;
        if (restartTimer !== undefined && delayOverride === undefined) return;
        clearRestart();
        const delay = typeof delayOverride === "number" ? delayOverride : retryDelay;
        retryDelay = Math.min(MAX_RESTART_DELAY_MS, Math.round(Math.max(BASE_RESTART_DELAY_MS, retryDelay) * 1.5));
        restartTimer = setTimeout(() => {
          restartTimer = undefined;
          if (!disposed && !stoppedByUser && !isRecognizing && !isStarting && canAutoStartHandsFree(micFsmRef.current)) {
            startWebRec();
          }
        }, delay);
      };

      const startWebRec = () => {
        if (disposed || stoppedByUser || isRecognizing || isStarting) return;
        clearRestart();
        try {
          if (rec) abortRec();
          const r = new SpeechRecognitionCtor();
          rec = r;
          r.lang = voiceLang;
          r.continuous = true;
          r.interimResults = true;
          r.maxAlternatives = 5;

          r.onstart = () => {
            if (disposed || stoppedByUser || rec !== r) return;
            isStarting = false;
            isRecognizing = true;
            lastActivityAt = Date.now();
            retryDelay = BASE_RESTART_DELAY_MS;
            dispatchMic({ type: "INIT_PERMISSION", permissionState: "granted" });
            setPhase((prev) => (prev === "awake" || prev === "thinking" || prev === "speaking" ? prev : "sleep"));
          };

          r.onresult = (event: any) => {
            if (disposed || stoppedByUser || rec !== r) return;
            lastActivityAt = Date.now();
            retryDelay = BASE_RESTART_DELAY_MS;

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

            // While TTS is speaking, keep recognition running but ignore self-echo EXCEPT interrupt commands
            if (speakingRef.current) {
              const interruptHit = isSpeechInterruptPhrase([
                ...finalAlts.filter(Boolean),
                ...interimAlts.filter(Boolean),
              ]);
              if (interruptHit) {
                lastHeardRef.current = { text: fold(interruptHit), at: Date.now() };
                clearTimeout(interimWakeTimerRef.current);
                setPartial("");
                setHeard(interruptHit);
                setReply(voiceLangRef.current === "en-US" ? "Stopped reading." : "Đã dừng đọc.");
                stopSpeakingNowRef.current();
              }
              return;
            }

            if (Date.now() < cooldownUntilRef.current) return;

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
                  if (!disposed && !stoppedByUser && !busyRef.current && !speakingRef.current && Date.now() >= awakeUntilRef.current) {
                    void handleUtteranceRef.current(snapshot);
                  }
                }, INTERIM_WAKE_SETTLE_MS);
              }
            }
          };

          r.onerror = (event: any) => {
            if (disposed || rec !== r) return;
            const code = String(event?.error || "");
            if (code === "not-allowed" || code === "service-not-allowed") {
              // Permission explicitly denied: stop retries and show a clear message
              stoppedByUser = true;
              abortRec();
              dispatchMic({ type: "AUTO_PERMISSION_ERROR" });
              setPhase("error");
              setReply(
                voiceLangRef.current === "en-US"
                  ? "Microphone permission was denied. Enable Microphone in your browser settings and tap the mic icon."
                  : "Quyền truy cập Micro bị từ chối. Hãy bật Micro trong cài đặt trình duyệt rồi bấm lại biểu tượng micro.",
              );
              return;
            }
            // Transient errors ("no-speech", "aborted", "network", "audio-capture", etc.):
            // never turn off permanently; let onend or backoff timer restart cleanly.
            isStarting = false;
            isRecognizing = false;
            if (code === "no-speech" || code === "aborted") {
              retryDelay = BASE_RESTART_DELAY_MS;
              scheduleRestart(BASE_RESTART_DELAY_MS);
            } else {
              scheduleRestart();
            }
          };

          r.onend = () => {
            if (rec !== r) return;
            isStarting = false;
            isRecognizing = false;
            rec = null;
            if (disposed || stoppedByUser) return;
            if (!canAutoStartHandsFree(micFsmRef.current)) return;
            scheduleRestart();
          };

          isStarting = true;
          startAttemptAt = Date.now();
          r.start();
        } catch (err: any) {
          const msg = String(err?.message || "").toLowerCase();
          if (msg.includes("already started")) {
            isStarting = false;
            isRecognizing = true;
            lastActivityAt = Date.now();
            return;
          }
          isStarting = false;
          isRecognizing = false;
          abortRec();
          scheduleRestart();
        }
      };

      // Do NOT stop/abort Web Speech during TTS: results are filtered by speakingRef so
      // interrupt phrases ("dừng", "dừng lại", "im đi", "thôi") work and listening resumes instantly.
      pauseRecognitionRef.current = (pause: boolean) => {
        clearTimeout(interimWakeTimerRef.current);
        if (!pause && !disposed && !stoppedByUser && !isRecognizing && !isStarting && canAutoStartHandsFree(micFsmRef.current)) {
          retryDelay = BASE_RESTART_DELAY_MS;
          startWebRec();
        }
      };

      stopAndLockRecognitionRef.current = () => {
        stoppedByUser = true;
        abortRec();
      };

      manualStartRef.current = () => {
        stoppedByUser = false;
        retryDelay = BASE_RESTART_DELAY_MS;
        setReply("");
        if (!isRecognizing && !isStarting) {
          setPhase("loading");
          startWebRec();
        }
      };

      // 5-second watchdog: if voice assistant is enabled & granted but recognizer is not active, restart it
      watchdogTimer = setInterval(() => {
        if (disposed || stoppedByUser || !canAutoStartHandsFree(micFsmRef.current)) return;
        if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
        const now = Date.now();
        if (isStarting && now - startAttemptAt > WATCHDOG_INTERVAL_MS) {
          abortRec();
          startWebRec();
          return;
        }
        if (!isRecognizing && !isStarting && !restartTimer) {
          startWebRec();
          return;
        }
        if (!rec && !restartTimer) {
          isRecognizing = false;
          isStarting = false;
          startWebRec();
        }
      }, WATCHDOG_INTERVAL_MS);

      const handleResumeEvent = () => {
        if (disposed || stoppedByUser || !canAutoStartHandsFree(micFsmRef.current)) return;
        if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
        retryDelay = BASE_RESTART_DELAY_MS;
        if (!isRecognizing && !isStarting) {
          clearRestart();
          startWebRec();
        }
      };

      if (typeof document !== "undefined") {
        document.addEventListener("visibilitychange", handleResumeEvent);
      }
      if (typeof window !== "undefined") {
        window.addEventListener("online", handleResumeEvent);
      }

      // ONLY auto-start hands-free listening if permission is already 'granted' and not dismissed
      if (canAutoStartHandsFree(micFsmRef.current)) {
        setPhase("loading");
        startWebRec();
      } else {
        setPhase("idle");
      }

      cleanupEngine = () => {
        stoppedByUser = true;
        if (watchdogTimer) {
          clearInterval(watchdogTimer);
          watchdogTimer = undefined;
        }
        if (typeof document !== "undefined") {
          document.removeEventListener("visibilitychange", handleResumeEvent);
        }
        if (typeof window !== "undefined") {
          window.removeEventListener("online", handleResumeEvent);
        }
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
    unlockAudioOnUserGesture();

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setPhase("error");
      setReply("Trình duyệt yêu cầu kết nối bảo mật HTTPS để sử dụng Micro.");
      dispatchMic({ type: "DISMISS_PROMPT" });
      return;
    }

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      dispatchMic({ type: "REQUEST_UNSUPPORTED" });
      return;
    }

    const opId = ++micOpIdRef.current;
    dispatchMic({ type: "REQUEST_START" });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Immediately release hardware mic tracks so the browser tab red dot never stays stuck
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {}
      });
      if (!isMountedRef.current || micOpIdRef.current !== opId) return;
      writeDismissedThisSession(false);
      dispatchMic({ type: "REQUEST_GRANTED" });
      manualStartRef.current();
    } catch (err: any) {
      if (!isMountedRef.current || micOpIdRef.current !== opId) return;
      const name = String(err?.name || "");
      if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        setPhase("error");
        setReply("Không tìm thấy micro trên thiết bị này. Hãy kiểm tra tai nghe hoặc micro của máy.");
        dispatchMic({ type: "DISMISS_PROMPT" });
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        setPhase("error");
        setReply("Micro đang được ứng dụng khác sử dụng hoặc chưa sẵn sàng. Hãy đóng ứng dụng đó rồi thử lại.");
        dispatchMic({ type: "DISMISS_PROMPT" });
      } else if (name === "OverconstrainedError") {
        setPhase("error");
        setReply("Micro hiện tại không đáp ứng cấu hình thu âm. Hãy kiểm tra cài đặt thiết bị âm thanh.");
        dispatchMic({ type: "DISMISS_PROMPT" });
      } else if (name === "SecurityError") {
        setPhase("error");
        setReply("Trình duyệt chặn Micro do trang chưa chạy trên kết nối HTTPS an toàn.");
        dispatchMic({ type: "DISMISS_PROMPT" });
      } else if (name === "AbortError") {
        dispatchMic({ type: "DISMISS_PROMPT" });
      } else {
        // NotAllowedError / PermissionDeniedError -> show calm 2-step browser instructions
        dispatchMic({ type: "REQUEST_DENIED" });
      }
    }
  }, []);

  // Dismiss popup/card permanently for the session (X click OR Escape key OR "Để sau" OR outside click)
  const handleDismissCard = useCallback((e?: React.MouseEvent | MouseEvent) => {
    if (e && "stopPropagation" in e && typeof e.stopPropagation === "function") {
      e.stopPropagation();
    }
    micOpIdRef.current += 1;
    awakeUntilRef.current = 0;
    clearTimeout(sleepTimerRef.current);
    clearTimeout(interimWakeTimerRef.current);
    setShowGuide(false);
    stopAutoScroll("manual");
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

  // Focus trap & outside-click dismiss apply ONLY to the modal mic-permission dialog.
  // Non-modal voice status/guide/auto-scroll never steals focus from the lesson or AI chat box.
  useEffect(() => {
    if (!isCardOpen) return;
    const isModalPrompt = micFsm.promptVisible;

    let focusTimer: number | undefined;
    if (isModalPrompt) {
      previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      focusTimer = window.setTimeout(() => {
        const card = dialogCardRef.current;
        if (!card) return;
        const focusable = card.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length > 0 && !card.contains(document.activeElement)) {
          focusable[0].focus();
        }
      }, 20);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (isModalPrompt || showGuide)) {
        handleDismissCard();
        return;
      }
      if (isModalPrompt && e.key === "Tab" && dialogCardRef.current) {
        const focusable = Array.from(
          dialogCardRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const onPointerDownOutside = (e: MouseEvent) => {
      if (!micFsmRef.current.promptVisible) return;
      if (dialogCardRef.current && !dialogCardRef.current.contains(e.target as Node)) {
        handleDismissCard();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDownOutside);
    return () => {
      if (focusTimer !== undefined) window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDownOutside);
      if (isModalPrompt) {
        const prevEl = previousFocusRef.current;
        previousFocusRef.current = null;
        if (prevEl && prevEl.isConnected && typeof prevEl.focus === "function") {
          prevEl.focus();
        }
      }
    };
  }, [isCardOpen, micFsm.promptVisible, showGuide, handleDismissCard]);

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
          : "Đang trả lời…"
        : phase === "speaking"
          ? isEn
            ? "Speaking…"
            : "Đang đọc…"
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
          ? 'Say "Hey Smile"'
          : 'Gọi "Này Smile"';

  const handleTapPill = (e: React.MouseEvent) => {
    e.stopPropagation();
    unlockAudioOnUserGesture();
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
      ref={dialogCardRef}
      data-voice-panel
      data-voice-engine={engineLabel}
      data-voice-phase={phase}
      data-open={isCardOpen || undefined}
      role={isCardOpen ? "dialog" : "status"}
      aria-modal={isCardOpen ? true : undefined}
      aria-label={cardHeaderTitle}
      aria-live={isCardOpen ? undefined : "polite"}
      className={`fixed bottom-[calc(4.85rem+env(safe-area-inset-bottom,0px))] left-3 z-[250] md:bottom-4 text-[#134e4a] ${
        isCardOpen
          ? "ss-popup-origin w-[min(26rem,calc(100vw-1.5rem))] rounded-3xl border border-[#b2ebe2] bg-white/96 p-3.5 shadow-xl backdrop-blur"
          : ""
      }`}
    >
      <div
        className={
          isCardOpen
            ? "flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 text-xs font-bold"
            : "flex items-center gap-2 text-xs font-bold"
        }
      >
        <div
          className={
            isCardOpen
              ? "flex min-w-[8.5rem] flex-1 items-center gap-2 overflow-hidden"
              : "flex items-center gap-2"
          }
        >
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
                  ? 'Call "Hey Smile" to wake the assistant'
                  : 'Gọi "Này Smile" để kích hoạt'
            }
            className={`relative flex shrink-0 items-center justify-center gap-2 rounded-full cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f766e] focus-visible:ring-offset-2 ${
              isCardOpen
                ? "h-9 w-9 bg-[#e6f6f2]"
                : "h-11 w-11 md:w-auto md:px-3.5 border border-[#b2ebe2] bg-white/95 shadow-lg backdrop-blur hover:bg-[#f0fdfa]"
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
              <span className="hidden md:inline whitespace-nowrap text-slate-800">{pillStatusText}</span>
            )}
          </button>

          {isCardOpen && (
            <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
              <span
                title={cardHeaderTitle}
                className="min-w-0 flex-1 truncate text-[13px] font-extrabold text-slate-900 leading-snug"
              >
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
        </div>

        <div className={isCardOpen ? "ml-auto flex shrink-0 items-center gap-1.5" : "flex shrink-0 items-center gap-2"}>
          {engineLabel === "web" && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                updateVoiceLang(isEn ? "vi-VN" : "en-US");
              }}
              aria-label={isEn ? "Switch voice recognition to Vietnamese" : "Chuyển nhận giọng nói sang tiếng Anh"}
              title={isEn ? "Đang nghe tiếng Anh (bấm để đổi sang Tiếng Việt)" : "Đang nghe tiếng Việt (bấm để đổi sang English)"}
              className={`${isCardOpen ? "inline-flex" : "hidden md:inline-flex"} h-8 shrink-0 items-center gap-1 rounded-full border px-2 text-[11px] font-extrabold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f766e] ${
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
              className="relative z-10 hidden md:flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-500 shadow-sm hover:bg-rose-50 hover:text-rose-600 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f766e]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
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
                  <div className="flex flex-col gap-2">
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
                    <button
                      type="button"
                      onClick={() => handleDismissCard()}
                      className="btn-base w-full min-h-[38px] rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      {isEn ? "Maybe later" : "Để sau"}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {!micFsm.promptVisible && showGuide && (
            <div
              data-voice-command-guide
              className="rounded-2xl border border-[#b2ebe2] bg-[#f0fdfa] p-2.5 text-xs leading-relaxed text-slate-700 space-y-1.5"
            >
              <p className="font-extrabold text-[#134e4a]">
                {isEn
                  ? 'Voice commands (say "Hey Smile" first):'
                  : 'Danh sách lệnh giọng nói (gọi "Này Smile" trước):'}
              </p>
              <ul className="space-y-1 text-[11.5px] text-slate-700">
                <li>
                  <strong className="text-[#134e4a]">{isEn ? "Scroll:" : "Cuộn trang:"}</strong>{" "}
                  {isEn
                    ? '"Scroll down a little", "Scroll down / up", "Top / bottom of page"'
                    : '"Lướt xuống một xíu", "Cuộn xuống / lên", "Lên đầu bài / Xuống cuối bài"'}
                </li>
                <li>
                  <strong className="text-[#134e4a]">{isEn ? "Auto-scroll:" : "Đọc từ từ:"}</strong>{" "}
                  {isEn
                    ? '"Slow scroll", "Stop", "Faster / Slower"'
                    : '"Đọc từ từ / Tự cuộn", "Dừng lại", "Nhanh lên / Chậm lại"'}
                </li>
                <li>
                  <strong className="text-[#134e4a]">{isEn ? "AI Assistant:" : "Trợ lý AI:"}</strong>{" "}
                  {isEn
                    ? '"Write + question", "Send now", "Clear all"'
                    : '"Viết + nội dung câu hỏi", "Gửi ngay", "Xoá hết"'}
                </li>
                <li>
                  <strong className="text-[#134e4a]">{isEn ? "Navigation:" : "Điều hướng:"}</strong>{" "}
                  {isEn
                    ? '"Open + section", "Option A–D", "Go back", "Close"'
                    : '"Mở + tên mục", "Chọn đáp án A–D", "Quay lại", "Đóng"'}
                </li>
              </ul>
              <p className="text-[11px] text-slate-500">
                {isEn
                  ? 'Hands-free stays awake 60s after each command. Say "Help" anytime.'
                  : 'Sau mỗi lệnh cuộn, viết, gửi, trợ lý nghe tiếp 60 giây không cần gọi lại.'}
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
                onClick={() => {
                  const next = scaleAutoSpeed(1 / 1.5);
                  setReply(isEn ? `Slower (${next} px/s).` : `Chậm hơn (${next} px/s).`);
                }}
                className="btn-base min-h-[34px] rounded-xl border border-[#b2ebe2] bg-[#f0fdfa] px-2.5 text-xs font-bold text-[#134e4a] hover:bg-[#ccfbf1] cursor-pointer"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? "Slower" : "Chậm hơn"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = scaleAutoSpeed(1.5);
                  setReply(isEn ? `Faster (${next} px/s).` : `Nhanh hơn (${next} px/s).`);
                }}
                className="btn-base min-h-[34px] rounded-xl border border-[#b2ebe2] bg-[#f0fdfa] px-2.5 text-xs font-bold text-[#134e4a] hover:bg-[#ccfbf1] cursor-pointer"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isEn ? "Faster" : "Nhanh hơn"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAutoScroll("manual");
                  setReply(isEn ? "Stopped scrolling." : "Đã dừng lại.");
                }}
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
