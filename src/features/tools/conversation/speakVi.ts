// Vietnamese & English read-aloud with Gemini TTS primary voice, async voice loading, Chromium 15s keep-alive, and zero-overlap guarantees.
// Order for Vietnamese: /api/gemini-tts → /api/podcast-tts → Google TTS → Android native TTS → Web Speech API (ONLY if a vi-VN voice exists).
import { Capacitor } from "@capacitor/core";
import { loudAudio } from "../../../lib/loudAudio";
import {
  fetchVietnameseTtsBlob,
  hasEnglishSegment,
  prefetchVietnameseTts,
  prepareSpeechText,
  speakBilingual,
  splitVietnameseSpeechChunks,
  stopBilingualSpeech,
} from "../../../lib/voice/bilingualTts";
import { claimAudioChannel, releaseAudioChannel } from "../../../lib/voice/audioCoordinator";

let current: HTMLAudioElement | null = null;
let currentObjectUrl: string | null = null;
let currentAbort: AbortController | null = null;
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

function cleanupCurrentAudio() {
  if (currentAbort) {
    try {
      currentAbort.abort();
    } catch {
      // ignore
    }
    currentAbort = null;
  }
  if (current) {
    current.onended = null;
    current.onerror = null;
    current.onplaying = null;
    try {
      current.pause();
      current.removeAttribute("src");
    } catch {
      // ignore
    }
    current = null;
  }
  if (currentObjectUrl && typeof URL !== "undefined") {
    try {
      URL.revokeObjectURL(currentObjectUrl);
    } catch {
      // ignore
    }
    currentObjectUrl = null;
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
  cleanupCurrentAudio();
  stopBilingualSpeech();
  activeUtterances.clear();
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
  return splitVietnameseSpeechChunks(text, maxLen);
}

async function webSpeakChunked(text: string, langPrefix: "vi" | "en", rate: number, token: number): Promise<boolean> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const syncVoices = window.speechSynthesis.getVoices();
  const voices = syncVoices.length > 0 ? syncVoices : await waitForVoices();
  if (token !== speakToken) return false;

  const voice = pickWebVoice(voices, langPrefix);
  // STRICT RULE: NEVER read Vietnamese text with a non-Vietnamese browser voice.
  if (langPrefix === "vi" && !voice) return false;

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
          u.lang = "en-US";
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

/** Asks the server for the AI voice ahead of time (it caches the audio), so a later speakVi(text) starts at once. */
export function prefetchVi(text: string) {
  prefetchVietnameseTts(text);
}

function playBlob(blob: Blob, rate: number, token: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (token !== speakToken || typeof URL === "undefined") return resolve(false);
    const objectUrl = URL.createObjectURL(blob);
    const a = loudAudio(objectUrl);
    a.playbackRate = Math.max(0.5, Math.min(2, rate));
    current = a;
    currentObjectUrl = objectUrl;
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(giveUp);
      a.onended = null;
      a.onerror = null;
      a.onplaying = null;
      if (current === a) current = null;
      if (currentObjectUrl === objectUrl) currentObjectUrl = null;
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore
      }
      resolve(ok);
    };
    const giveUp = window.setTimeout(() => {
      try {
        a.pause();
      } catch {
        // ignore
      }
      finish(false);
    }, 35_000);
    a.onended = () => finish(true);
    a.onerror = () => finish(false);
    a.play().catch(() => finish(false));
  });
}

/** `rate`: 1 = normal speed (the lesson reader passes its speed slider). */
export async function speakVi(text: string, rate = 1): Promise<boolean> {
  const t = prepareSpeechText(text);
  if (!t) return false;
  stopSpeaking();

  // Mixed English–Vietnamese (or pure English) text: delegate to speakBilingual which uses
  // Gemini TTS -> /api/podcast-tts -> Google TTS -> strict vi-VN Web Speech for Vietnamese
  // and English voices for English segments, while owning its audioCoordinator channel cleanly.
  if (hasEnglishSegment(t, "vi")) {
    return await speakBilingual(t, { rate, defaultLang: "vi" });
  }

  const channelGen = claimAudioChannel("conversation-tts", stopSpeaking);
  convChannelGen = channelGen;
  const token = speakToken;
  const abortCtrl = new AbortController();
  currentAbort = abortCtrl;

  try {
    if (typeof navigator === "undefined" || navigator.onLine !== false) {
      const parts = splitChunks(t, 250);
      if (parts.length === 0) return false;

      let nextBlobP: Promise<Blob | null> | null = fetchVietnameseTtsBlob(parts[0], abortCtrl.signal);
      let i = 0;
      for (; i < parts.length; i++) {
        if (token !== speakToken || abortCtrl.signal.aborted) return false;
        const blob = await nextBlobP;
        if (token !== speakToken || abortCtrl.signal.aborted) return false;

        // Preload chunk i+1 while chunk i is playing so long replies flow smoothly
        nextBlobP = i + 1 < parts.length ? fetchVietnameseTtsBlob(parts[i + 1], abortCtrl.signal) : null;

        if (!blob) break;
        const ok = await playBlob(blob, rate, token);
        if (token !== speakToken || abortCtrl.signal.aborted) return true; // stopped mid-way
        if (!ok) break;
      }
      if (i === parts.length) return true;
      if (token !== speakToken || abortCtrl.signal.aborted) return false;
      return await deviceSpeak(parts.slice(i).join(" "), rate, token);
    }
    return await deviceSpeak(t, rate, token);
  } finally {
    if (token === speakToken) {
      cleanupCurrentAudio();
    }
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
  if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android") {
    const channelGen = claimAudioChannel("conversation-tts", stopSpeaking);
    convChannelGen = channelGen;
    try {
      const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
      await TextToSpeech.speak({ text: t, lang: "en-US", rate: 0.96 * rate, pitch: 1, volume: 1, category: "playback" });
      return true;
    } catch {
      // fall through to speakBilingual
    } finally {
      releaseAudioChannel("conversation-tts", channelGen);
    }
  }
  return await speakBilingual(t, { rate, defaultLang: "en" });
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  try {
    window.speechSynthesis.getVoices();
  } catch {
    // ignore
  }
}
