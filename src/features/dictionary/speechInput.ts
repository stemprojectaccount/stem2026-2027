// Speech input for "Tra từ & Dịch": say a word to look it up, and pronunciation practice.
// Android app: @capacitor-community/speech-recognition (asks for the microphone on first use).
// Browsers: Web Speech API (Chrome / Edge). Windows app (Electron): not available – Electron has no
// speech service, so the 🎤 buttons are hidden there.
import { Capacitor } from "@capacitor/core";

export type SpeechLang = "en-US" | "vi-VN";

export class SpeechError extends Error {
  constructor(message: string, public denied = false) {
    super(message);
  }
}

const isElectron = () => typeof navigator !== "undefined" && /Electron/i.test(navigator.userAgent);
type WebRecognition = {
  lang: string;
  maxAlternatives: number;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onaudioend?: (() => void) | null;
  onend: (() => void) | null;
};
const webCtor = (): (new () => WebRecognition) | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return ((w.SpeechRecognition || w.webkitSpeechRecognition) as new () => WebRecognition) || null;
};

let availableCache: Promise<boolean> | null = null;
/** Can this device listen? (cached) */
export function speechAvailable(): Promise<boolean> {
  if (!availableCache) {
    availableCache = (async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          const { SpeechRecognition } = await import("@capacitor-community/speech-recognition");
          return (await SpeechRecognition.available()).available;
        } catch {
          return false;
        }
      }
      return !isElectron() && !!webCtor();
    })();
  }
  return availableCache;
}

let current: { stop: () => void } | null = null;
let listenSession = 0;

export function stopListening() {
  listenSession += 1;
  try {
    current?.stop();
  } catch {
    // ignore
  }
  current = null;
}

/** Listen once; resolves with what was heard (best guess first, up to 5 alternatives). */
export async function listenOnce(lang: SpeechLang, timeoutMs = 8000): Promise<string[]> {
  stopListening();
  const mySession = listenSession;

  if (Capacitor.isNativePlatform()) {
    const { SpeechRecognition } = await import("@capacitor-community/speech-recognition");
    let perm = await SpeechRecognition.checkPermissions();
    if (perm.speechRecognition !== "granted") perm = await SpeechRecognition.requestPermissions();
    if (perm.speechRecognition !== "granted") {
      throw new SpeechError("Cần cho phép dùng micro để nói. Mở Cài đặt điện thoại → Ứng dụng → SmartStudy → Quyền → Micro.", true);
    }
    current = { stop: () => void SpeechRecognition.stop().catch(() => {}) };
    try {
      const res = await Promise.race([
        SpeechRecognition.start({ language: lang, maxResults: 5, partialResults: false, popup: false, prompt: lang === "vi-VN" ? "Hãy nói…" : "Say it…" }),
        new Promise<never>((_, rej) => setTimeout(() => rej(new SpeechError("Không nghe thấy gì. Bấm 🎤 và nói rõ hơn nhé.")), timeoutMs + 2000)),
      ]);
      const matches = (res as { matches?: string[] })?.matches || [];
      if (!matches.length) throw new SpeechError("Không nghe rõ. Thử nói lại chậm và rõ hơn nhé.");
      return matches;
    } catch (e) {
      if (e instanceof SpeechError) throw e;
      throw new SpeechError("Không nghe rõ. Thử nói lại chậm và rõ hơn nhé.");
    } finally {
      if (listenSession === mySession) current = null;
    }
  }

  const Ctor = webCtor();
  if (!Ctor || isElectron()) throw new SpeechError("Thiết bị này chưa hỗ trợ nhận giọng nói.");
  return new Promise<string[]>((resolve, reject) => {
    const rec = new Ctor();
    rec.lang = lang;
    rec.maxAlternatives = 5;
    rec.interimResults = false;
    rec.continuous = false;
    let done = false;
    const finish = (fn: () => void) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      rec.onresult = null;
      rec.onerror = null;
      rec.onaudioend = null;
      rec.onend = null;
      if (listenSession === mySession) current = null;
      fn();
    };
    const timer = setTimeout(() => {
      try { rec.abort(); } catch {}
      finish(() => reject(new SpeechError("Không nghe thấy gì. Bấm 🎤 và nói rõ hơn nhé.")));
    }, timeoutMs);
    rec.onresult = (e) => {
      const r = e.results[0];
      const list: string[] = [];
      for (let i = 0; i < r.length; i++) list.push(r[i].transcript.trim());
      finish(() => resolve(list.filter(Boolean)));
    };
    rec.onerror = (e) =>
      finish(() =>
        reject(
          e.error === "not-allowed" || e.error === "service-not-allowed"
            ? new SpeechError("Cần cho phép dùng micro (biểu tượng ổ khoá trên thanh địa chỉ).", true)
            : e.error === "no-speech"
            ? new SpeechError("Không nghe thấy gì. Bấm 🎤 và nói rõ hơn nhé.")
            : e.error === "network"
            ? new SpeechError("Nhận giọng nói cần có mạng.")
            : e.error === "audio-capture"
            ? new SpeechError("Không tìm thấy micro trên thiết bị.")
            : new SpeechError("Không nghe rõ. Thử nói lại nhé.")
        )
      );
    rec.onend = () => finish(() => reject(new SpeechError("Không nghe thấy gì. Bấm 🎤 và nói rõ hơn nhé.")));
    current = {
      stop: () => {
        try { rec.abort(); } catch {}
      },
    };
    try {
      rec.start();
    } catch {
      finish(() => reject(new SpeechError("Không thể khởi động micro. Thử bấm 🎤 lại nhé.")));
    }
  });
}

// ---------- smart answer & pronunciation normalization ----------
const DIGIT_TO_EN_WORD: Record<string, string> = {
  "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four",
  "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine",
  "10": "ten", "11": "eleven", "12": "twelve", "13": "thirteen",
  "14": "fourteen", "15": "fifteen", "16": "sixteen", "17": "seventeen",
  "18": "eighteen", "19": "nineteen", "20": "twenty",
};

const CONTRACTIONS: [RegExp, string][] = [
  [/\bi'm\b/g, "i am"],
  [/\byou're\b/g, "you are"],
  [/\bwe're\b/g, "we are"],
  [/\bthey're\b/g, "they are"],
  [/\bhe's\b/g, "he is"],
  [/\bshe's\b/g, "she is"],
  [/\bit's\b/g, "it is"],
  [/\bdon't\b/g, "do not"],
  [/\bdoesn't\b/g, "does not"],
  [/\bdidn't\b/g, "did not"],
  [/\bcan't\b/g, "cannot"],
  [/\bwon't\b/g, "will not"],
  [/\bisn't\b/g, "is not"],
  [/\baren't\b/g, "are not"],
];

/** Normalize English speech answers: lowercase, expand contractions, unify digits (0-20) to words, strip punctuation. */
export const normalizeSpokenAnswer = (s: string): string => {
  let out = s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  for (const [re, rep] of CONTRACTIONS) {
    out = out.replace(re, rep);
  }
  out = out
    .replace(/\b(\d{1,2})\b/g, (d) => DIGIT_TO_EN_WORD[d] ?? d)
    .replace(/'/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return out;
};

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const d = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return d[n];
}

export type PronunciationGrade = "good" | "close" | "retry";
/**
 * Compare what the recogniser heard with the target word/phrase using smart normalization
 * (handles punctuation, contractions, whitespace, and spoken digits vs number words).
 */
export function gradePronunciation(target: string, heard: string[]): { grade: PronunciationGrade; heard: string } {
  const t = normalizeSpokenAnswer(target);
  let best = { grade: "retry" as PronunciationGrade, heard: heard[0] || "", ratio: 1 };
  if (!t) return { grade: "retry", heard: heard[0] || "" };

  for (let i = 0; i < heard.length; i++) {
    const h = heard[i];
    const n = normalizeSpokenAnswer(h);
    if (!n) continue;
    if (n === t || n.split(" ").includes(t) || n.replace(/ /g, "") === t.replace(/ /g, "")) {
      return { grade: i === 0 ? "good" : "close", heard: h };
    }
    const ratio = levenshtein(n, t) / Math.max(n.length, t.length);
    if (ratio < best.ratio) best = { grade: ratio <= 0.34 ? "close" : "retry", heard: h, ratio };
  }
  return { grade: best.grade, heard: best.heard };
}
