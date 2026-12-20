// Vietnamese & English read-aloud with strict per-segment language routing, punctuation-only pauses, and zero-overlap guarantees.
// Vietnamese: /api/gemini-tts (vi-VN) -> /api/podcast-tts (vi) -> Google TTS (tl=vi) -> Web Speech (ONLY if vi-VN voice exists) [or Android native vi-VN].
// English:    /api/gemini-tts (en-US) -> Google TTS (tl=en-US) -> Web Speech (en-US voice only) [or Android native en-US].
import { Capacitor } from "@capacitor/core";
import {
  prefetchVietnameseTts,
  prepareSpeechText,
  segmentBilingualText,
  speakBilingual,
  stopBilingualSpeech,
  waitForSystemVoices,
} from "../../../lib/voice/bilingualTts";
import { claimAudioChannel, releaseAudioChannel } from "../../../lib/voice/audioCoordinator";

let speakToken = 0;
let convChannelGen = 0;

export function stopSpeaking() {
  speakToken += 1;
  releaseAudioChannel("conversation-tts", convChannelGen);
  stopBilingualSpeech();
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/**
 * Wait for `speechSynthesis.getVoices()` to populate (handles Chromium's async `voiceschanged` race).
 */
export function waitForVoices(timeoutMs = 1200): Promise<SpeechSynthesisVoice[]> {
  return waitForSystemVoices(timeoutMs);
}

/** Asks the server for the AI voice ahead of time (it caches the audio), so a later speakVi(text) starts at once. */
export function prefetchVi(text: string) {
  prefetchVietnameseTts(text);
}

async function sleepNativePause(ms: number, token: number): Promise<void> {
  if (ms <= 0 || token !== speakToken || typeof window === "undefined") return;
  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function speakAndroidNativeSegmented(
  text: string,
  defaultLang: "vi" | "en",
  rate: number,
  token: number,
): Promise<boolean> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") return false;
  const segments = segmentBilingualText(text, defaultLang);
  if (segments.length === 0) return true;

  const channelGen = claimAudioChannel("conversation-tts", stopSpeaking);
  convChannelGen = channelGen;
  try {
    const { TextToSpeech } = await import("@capacitor-community/text-to-speech");
    for (let i = 0; i < segments.length; i++) {
      if (token !== speakToken) return false;
      const seg = segments[i];
      const lang = seg.lang === "en" ? "en-US" : "vi-VN";
      const segRate = (seg.lang === "en" ? 0.94 : 0.96) * rate;
      await TextToSpeech.speak({
        text: seg.text,
        lang,
        rate: segRate,
        pitch: 1,
        volume: 1,
        category: "playback",
      });
      if (token !== speakToken) return false;
      if (seg.pauseAfterMs && i < segments.length - 1) {
        await sleepNativePause(seg.pauseAfterMs, token);
      }
    }
    return token === speakToken;
  } catch {
    return false;
  } finally {
    releaseAudioChannel("conversation-tts", channelGen);
  }
}

/** `rate`: 1 = normal speed (the lesson reader passes its speed slider). */
export async function speakVi(text: string, rate = 1): Promise<boolean> {
  const t = prepareSpeechText(text);
  if (!t) return false;
  stopSpeaking();
  const token = speakToken;

  // Always route through strict per-segment bilingual TTS (never mixes vi/en in one call, strips punctuation to pauses)
  if (typeof navigator === "undefined" || navigator.onLine !== false) {
    const ok = await speakBilingual(t, { rate, defaultLang: "vi" });
    if (ok || token !== speakToken) return ok;
  }

  // Offline / fallback on native Android Capacitor: speak per-segment with strict matching lang
  if (token === speakToken && Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android") {
    return await speakAndroidNativeSegmented(t, "vi", rate, token);
  }

  return await speakBilingual(t, { rate, defaultLang: "vi" });
}

export async function speakEn(text: string, rate = 1): Promise<boolean> {
  const t = prepareSpeechText(text);
  if (!t) return false;
  stopSpeaking();
  const token = speakToken;

  if (typeof navigator === "undefined" || navigator.onLine !== false) {
    const ok = await speakBilingual(t, { rate, defaultLang: "en" });
    if (ok || token !== speakToken) return ok;
  }

  if (token === speakToken && Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android") {
    return await speakAndroidNativeSegmented(t, "en", rate, token);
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
