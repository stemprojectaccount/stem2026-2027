// Vietnamese & English read-aloud with async voice loading, Chromium 15s keep-alive, and zero-overlap guarantees.
// Order: server natural AI voice (/api/podcast-tts) → Android native TTS → Web Speech API (chunked + keep-alive).
import { Capacitor } from "@capacitor/core";
import { apiUrl } from "../../../lib/apiBase";
import { loudAudio } from "../../../lib/loudAudio";
import {
  hasEnglishSegment,
  prepareSpeechText,
  speakBilingual,
  stopBilingualSpeech,
} from "../../../lib/voice/bilingualTts";
import { claimAudioChannel, releaseAudioChannel } from "../../../lib/voice/audioCoordinator";

let current: HTMLAudioElement | null = null;
let speakToken = 0;
let convChannelGen = 0;
let keepAliveTimer: number | null = null;
const activeUtterances = new Set<SpeechSynthesisUtterance>();

function clearKeepAlive() {
  if (keepAliveTimer !== null) {
    window.clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }
}

function startChromiumKeepAlive() {
  clearKeepAlive();
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  // Workaround for Chromium Web Speech bug that silently pauses utterances after ~14–15 seconds
  keepAliveTimer = window.setInterval(() => {
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking && !synth.paused) {
        synth.pause();
        synth.resume();
      } else if (!synth.speaking) {
        clearKeepAlive();
      }
    } catch {
      clearKeepAlive();
    }
  }, 10_000);
}

export function stopSpeaking() {
  speakToken += 1;
  releaseAudioChannel("conversation-tts", convChannelGen);
  clearKeepAlive();
  stopBilingualSpeech();
  activeUtterances.clear();
  if (current) {
    current.onended = null;
    current.onerror = null;
    current.onplaying = null;
    current.pause();
    current = null;
  }
  try {
    window.speechSynthesis?.cancel();
  } catch {
    // ignore
  }
}

/**
 * Wait for `speechSynthesis.getVoices()` to populate (handles Chromium's async `voiceschanged` race).
 */
export function waitForVoices(timeoutMs = 1200): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return Promise.resolve([]);
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.speechSynthesis.removeEventListener?.("voiceschanged", onVoices);
      resolve(window.speechSynthesis.getVoices() || []);
    };
    const onVoices = () => finish();
    const timer = window.setTimeout(finish, timeoutMs);
    window.speechSynthesis.addEventListener?.("voiceschanged", onVoices);
  });
}

function pickWebVoice(voices: SpeechSynthesisVoice[], langPrefix: "vi" | "en"): SpeechSynthesisVoice | undefined {
  if (langPrefix === "vi") {
    const viVoices = voices.filter((v) => /^vi([-_]|$)/i.test(v.lang));
    return (
      viVoices.find((v) => /google/i.test(v.name)) ||
      viVoices.find((v) => /natural|online/i.test(v.name)) ||
      viVoices[0]
    );
  }
  const enVoices = voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  return (
    enVoices.find((v) => /google us english|samantha|aria|jenny/i.test(v.name)) ||
    enVoices.find((v) => /^en[-_]US/i.test(v.lang)) ||
    enVoices.find((v) => /^en[-_]GB/i.test(v.lang)) ||
    enVoices[0]
  );
}

/** Split text into <= maxLen sentence chunks to prevent Chromium long-utterance stalls. */
function splitChunks(text: string, maxLen: number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const s of text.match(/[^.!?…\n]+[.!?…]*\s*/g) || [text]) {
    if (cur && (cur + s).length > maxLen) {
      out.push(cur.trim());
      cur = "";
    }
    if (s.length > maxLen) {
      if (cur.trim()) {
        out.push(cur.trim());
        cur = "";
      }
      for (let idx = 0; idx < s.length; idx += maxLen) {
        const slice = s.slice(idx, idx + maxLen).trim();
        if (slice) out.push(slice);
      }
    } else {
      cur += s;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

async function webSpeakChunked(text: string, langPrefix: "vi" | "en", rate: number, token: number): Promise<boolean> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const syncVoices = window.speechSynthesis.getVoices();
  const voices = syncVoices.length > 0 ? syncVoices : await waitForVoices();
  if (token !== speakToken) return false;

  const voice = pickWebVoice(voices, langPrefix);
  // For Vietnamese, require a vi voice if available; for English allow en-US fallback even if OS voice list is empty
  if (langPrefix === "vi" && !voice && voices.length > 0) return false;

  const chunks = splitChunks(text, 180);
  startChromiumKeepAlive();

  try {
    for (const chunk of chunks) {
      if (token !== speakToken) return false;
      const ok = await new Promise<boolean>((resolve) => {
        let done = false;
        const finish = (val: boolean) => {
          if (done) return;
          done = true;
          window.clearTimeout(guard);
          activeUtterances.delete(u);
          resolve(val);
        };
        const u = new SpeechSynthesisUtterance(chunk);
        activeUtterances.add(u);
        if (voice) {
          u.voice = voice;
          u.lang = voice.lang;
        } else {
          u.lang = langPrefix === "vi" ? "vi-VN" : "en-US";
        }
        u.rate = (langPrefix === "vi" ? 0.95 : 0.96) * rate;
        u.onend = () => finish(true);
        u.onerror = () => finish(false);
        const estimatedMs = Math.max(12_000, Math.round((chunk.length / Math.max(0.5, rate)) * 120));
        const guard = window.setTimeout(() => finish(true), Math.min(25_000, estimatedMs));
        try {
          window.speechSynthesis.speak(u);
        } catch {
          finish(false);
        }
      });
      if (!ok || token !== speakToken) return false;
    }
    return true;
  } finally {
    if (token === speakToken) clearKeepAlive();
  }
}

// the server may retry the AI voice a few times; past this it is treated as unreachable
const SERVER_START_MS = 20_000;

const viTtsUrl = (text: string) => apiUrl(`/api/podcast-tts?speaker=Lan&slow=0&text=${encodeURIComponent(text.trim().slice(0, 600))}`);

/** Asks the server for the AI voice ahead of time (it caches the audio), so a later speakVi(text) starts at once. */
export function prefetchVi(text: string) {
  if (!text.trim() || navigator.onLine === false) return;
  void fetch(viTtsUrl(text)).catch(() => undefined);
}

function serverSpeak(text: string, rate = 1, token: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (token !== speakToken) return resolve(false);
    const a = loudAudio(viTtsUrl(text));
    a.playbackRate = rate;
    current = a;
    let started = false;
    const giveUp = window.setTimeout(() => {
      if (started) return;
      a.pause();
      resolve(false);
    }, SERVER_START_MS);
    a.onplaying = () => { started = true; window.clearTimeout(giveUp); };
    a.onended = () => { window.clearTimeout(giveUp); resolve(true); };
    a.onerror = () => { window.clearTimeout(giveUp); resolve(started); };
    a.play().catch(() => { window.clearTimeout(giveUp); resolve(false); });
  });
}

/** `rate`: 1 = normal speed (the lesson reader passes its speed slider). */
export async function speakVi(text: string, rate = 1): Promise<boolean> {
  const t = prepareSpeechText(text);
  if (!t) return false;
  stopSpeaking();
  const channelGen = claimAudioChannel("conversation-tts", stopSpeaking);
  convChannelGen = channelGen;
  const token = speakToken;

  try {
    // Mixed English–Vietnamese (or pure English) text: read each segment with its matching voice (en-US / vi-VN)
    if (hasEnglishSegment(t, "vi")) {
      return await speakBilingual(t, { rate, defaultLang: "vi" });
    }

    if (navigator.onLine !== false) {
      const parts = splitChunks(t, 480);
      let i = 0;
      for (; i < parts.length; i++) {
        if (token !== speakToken) return false;
        if (i + 1 < parts.length) prefetchVi(parts[i + 1]);
        if (!(await serverSpeak(parts[i], rate, token))) break;
        if (token !== speakToken || !current) return true; // stopped mid-way
      }
      if (i === parts.length) return true;
      if (token !== speakToken) return false;
      current = null;
      return await deviceSpeak(parts.slice(i).join(" "), rate, token);
    }
    return await deviceSpeak(t, rate, token);
  } finally {
    releaseAudioChannel("conversation-tts", channelGen);
  }
}

async function deviceSpeak(t: string, rate = 1, token: number): Promise<boolean> {
  if (token !== speakToken) return false;
  if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android") {
    try {
      const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
      await TextToSpeech.speak({ text: t, lang: "vi-VN", rate: 0.95 * rate, pitch: 1, volume: 1, category: "playback" });
      return true;
    } catch {
      // fall through
    }
  }
  return webSpeakChunked(t, "vi", rate, token);
}

export async function speakEn(text: string, rate = 1): Promise<boolean> {
  const t = prepareSpeechText(text);
  if (!t) return false;
  stopSpeaking();
  const channelGen = claimAudioChannel("conversation-tts", stopSpeaking);
  convChannelGen = channelGen;
  try {
    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android") {
      try {
        const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
        await TextToSpeech.speak({ text: t, lang: "en-US", rate: 0.96 * rate, pitch: 1, volume: 1, category: "playback" });
        return true;
      } catch {
        // fall through
      }
    }
    return await speakBilingual(t, { rate, defaultLang: "en" });
  } finally {
    releaseAudioChannel("conversation-tts", channelGen);
  }
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  try {
    window.speechSynthesis.getVoices();
  } catch {
    // ignore
  }
}
