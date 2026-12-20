// English (and Vietnamese) read-aloud for the dictionary & vocabulary cards.
// Order: ① server /api/dict/tts (natural AI voice, online only) ② dictionary mp3 ③ native Android TTS / Web Speech API.
// Includes async voiceschanged waiting, Chromium keep-alive, and monotonic token zero-overlap control.
import { Capacitor } from "@capacitor/core";
import { apiUrl } from "../../lib/apiBase";
import { loudAudio } from "../../lib/loudAudio";
import {
  hasEnglishSegment,
  prepareSpeechText,
  speakBilingual,
  stopBilingualSpeech,
} from "../../lib/voice/bilingualTts";
import { claimAudioChannel, releaseAudioChannel } from "../../lib/voice/audioCoordinator";

export type Accent = "us" | "uk";

let current: HTMLAudioElement | null = null;
let playToken = 0;
let dictChannelGen = 0;
const activeDictUtterances = new Set<SpeechSynthesisUtterance>();

export function stopAll() {
  playToken += 1;
  releaseAudioChannel("dictionary-tts", dictChannelGen);
  stopBilingualSpeech();
  activeDictUtterances.clear();
  if (current) {
    current.onended = null;
    current.onerror = null;
    current.pause();
    current = null;
  }
  try {
    window.speechSynthesis?.cancel();
  } catch {
    // ignore
  }
}

function playUrl(url: string, rate = 1, startMs = 0, token?: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (token !== undefined && token !== playToken) return resolve(false);
    const a = loudAudio(url);
    a.playbackRate = rate;
    current = a;
    let settled = false;
    const done = (ok: boolean) => {
      if (!settled) {
        settled = true;
        resolve(ok);
      }
    };
    a.onended = () => done(true);
    a.onerror = () => done(false);
    if (startMs) setTimeout(() => { if (!settled && a.currentTime === 0) { a.pause(); done(false); } }, startMs);
    a.play().then(() => setTimeout(() => done(true), 50)).catch(() => done(false));
  });
}

async function nativeSpeak(text: string, lang: string, slow: boolean): Promise<boolean> {
  try {
    const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
    await TextToSpeech.speak({ text, lang, rate: slow ? 0.7 : 0.92, pitch: 1, volume: 1, category: "playback" });
    return true;
  } catch {
    return false;
  }
}

function waitForVoices(timeoutMs = 1200): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return Promise.resolve([]);
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.speechSynthesis.removeEventListener?.("voiceschanged", finish);
      resolve(window.speechSynthesis.getVoices() || []);
    };
    const timer = window.setTimeout(finish, timeoutMs);
    window.speechSynthesis.addEventListener?.("voiceschanged", finish);
  });
}

function pickVoice(voices: SpeechSynthesisVoice[], lang: string): SpeechSynthesisVoice | undefined {
  const norm = (l: string) => l.replace("_", "-").toLowerCase();
  const want = lang.toLowerCase();
  return (
    voices.find((v) => norm(v.lang) === want && /google/i.test(v.name)) ||
    voices.find((v) => norm(v.lang) === want && /natural|online/i.test(v.name)) ||
    voices.find((v) => norm(v.lang) === want) ||
    voices.find((v) => norm(v.lang).startsWith(want.split("-")[0]))
  );
}

async function webSpeak(text: string, lang: string, slow: boolean, token: number): Promise<boolean> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const syncVoices = window.speechSynthesis.getVoices();
  const voices = syncVoices.length > 0 ? syncVoices : await waitForVoices();
  if (token !== playToken) return false;
  const voice = pickVoice(voices, lang);
  if (!voice && voices.length > 0 && lang.startsWith("vi")) return false;

  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(guard);
      activeDictUtterances.delete(u);
      resolve(ok);
    };
    const u = new SpeechSynthesisUtterance(text);
    activeDictUtterances.add(u);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else {
      u.lang = lang;
    }
    u.rate = slow ? 0.72 : 0.92;
    u.onend = () => finish(true);
    u.onerror = () => finish(false);
    const guard = window.setTimeout(() => finish(true), 12_000);
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {
      finish(false);
    }
  });
}

/** Speak an English (or Vietnamese / bilingual) word/sentence using Google Text-to-Speech or bilingual Web Speech. */
export async function speak(text: string, opts: { accent?: Accent; slow?: boolean; audio?: string } = {}) {
  const clean = prepareSpeechText(text);
  if (!clean) return;
  const accent = opts.accent || "us";
  const hasVi = /[ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/.test(clean);
  const slow = !!opts.slow;
  stopAll();
  const channelGen = claimAudioChannel("dictionary-tts", stopAll);
  dictChannelGen = channelGen;
  const token = playToken;

  try {
    // Mixed English–Vietnamese sentence or vocabulary row: split into EN/VI segments
    if (hasVi && hasEnglishSegment(clean, "vi")) {
      await speakBilingual(clean, { rate: slow ? 0.78 : 1, defaultLang: "vi", skipChannelClaim: true });
      return;
    }

    const lang = hasVi ? "vi" : accent === "uk" ? "en-GB" : "en-US";
    if (navigator.onLine !== false) {
      const url = apiUrl(`/api/dict/tts?text=${encodeURIComponent(clean.slice(0, 400))}&lang=${lang}&slow=${slow ? 1 : 0}`);
      if (await playUrl(url, 1, 8000, token)) return;
      if (token !== playToken) return;
      current = null;
    }
    if (opts.audio && (await playUrl(opts.audio, slow ? 0.7 : 1, 0, token))) return;
    if (token !== playToken) return;
    current = null;

    const fallbackLang = lang === "vi" ? "vi-VN" : lang;
    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android") {
      await nativeSpeak(clean, fallbackLang, slow);
    } else {
      await webSpeak(clean, fallbackLang, slow, token);
    }
  } finally {
    releaseAudioChannel("dictionary-tts", channelGen);
  }
}

// Voices load asynchronously in Chromium: warm the list once
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  try {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", () => window.speechSynthesis.getVoices());
  } catch {
    // ignore
  }
}
