// Natural Vietnamese voices (Microsoft Edge "Read aloud" neural voices: HoaiMy, NamMinh). Free and keyless,
// but it is an unofficial endpoint: in tests (24/11/2026) about 1 in 3 Vietnamese requests closed without
// audio after ~2.7 s, so each request is retried. Callers fall back to the older voices when this throws.
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import type { Express } from "express";
import express from "express";

export const EDGE_VOICES = {
  Lan: "vi-VN-HoaiMyNeural",
  Minh: "vi-VN-NamMinhNeural",
  "en-US": "en-US-AvaMultilingualNeural",
  "en-GB": "en-GB-SoniaNeural",
} as const;

async function once(text: string, voice: string, rate: string): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text, { rate });
    const parts: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      audioStream.on("data", (d: Buffer) => parts.push(d));
      audioStream.on("close", () => resolve());
      audioStream.on("error", reject);
    });
    const buf = Buffer.concat(parts);
    if (!buf.length) throw new Error("Edge TTS: không có âm thanh");
    return buf;
  } finally {
    tts.close();
  }
}

/**
 * MP3 of `text` in a natural Vietnamese voice. Sends 3 requests at once and keeps the first that returns
 * audio (one at a time took 6–17 s per sentence because of the dropped requests; racing 3 took ~0.6 s),
 * with one more round if all 3 were dropped.
 */
export function edgeSpeak(text: string, speaker: string, slow: boolean, rounds = 2): Promise<Buffer> {
  return edgeSpeakVoice(text, speaker === "Minh" ? EDGE_VOICES.Minh : EDGE_VOICES.Lan, slow ? "-12%" : "-3%", rounds);
}

/** Same race with any Edge voice id (e.g. EDGE_VOICES["en-US"]); `rate` like "-30%". */
export async function edgeSpeakVoice(text: string, voice: string, rate: string, rounds = 2): Promise<Buffer> {
  for (let i = 0; i < rounds; i++) {
    try {
      return await Promise.any([once(text, voice, rate), once(text, voice, rate), once(text, voice, rate)]);
    } catch {
      // all 3 dropped: next round
    }
  }
  throw new Error("Edge TTS: không có âm thanh sau nhiều lần thử");
}

// ---------- Mixed Vietnamese / English ----------
// The Vietnamese voices read English words letter by letter or with Vietnamese sounds ("school" came out wrong).
// Lessons, podcasts and read-aloud mix the two languages, so each English run is read by a native English voice
// of the same gender and the MP3 pieces are joined (same Edge format, so the frames simply follow each other).

// Newer "Multilingual" voices sound most like a native speaker talking; the classic ones are the fallback
// when they are slow to answer. Rates: a normal conversational pace, a little under native speed (user, 11/12: -20% was too slow).
const EN_VOICE_FOR: Record<string, [string, string]> = {
  Lan: ["en-US-AvaMultilingualNeural", "en-US-AvaNeural"],
  Minh: ["en-US-AndrewMultilingualNeural", "en-US-AndrewNeural"],
};
export const EN_RATE = { normal: "-8%", slow: "-25%" };

/** English in a native voice: the Multilingual voice first, the classic one if that fails. */
export async function edgeSpeakEnglish(text: string, voices: [string, string], slow: boolean): Promise<Buffer> {
  const rate = slow ? EN_RATE.slow : EN_RATE.normal;
  try {
    return await edgeSpeakVoice(text, voices[0], rate, 2);
  } catch {
    return edgeSpeakVoice(text, voices[1], rate, 2);
  }
}

// One Vietnamese syllable written without tone marks: initial? + vowel group + final?
const VI_SYLLABLE = /^(ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnprstvx])?(oai|oay|uay|uoi|uya|uye|uyu|ieu|yeu|uou|ai|ao|au|ay|eo|eu|ia|ie|iu|oa|oe|oi|oo|ua|ue|ui|uo|uu|uy|ya|ye|io|[aeiouy])(ch|ng|nh|[cmnpt])?$/;
const WORD = /[A-Za-zÀ-ỹĐđ]+(?:['’][A-Za-z]+)?/g;

/** "en" = surely English, "vi" = has Vietnamese letters, "both" = could be a Vietnamese syllable without marks ("to", "anh", "a"). */
function wordLang(w: string): "en" | "vi" | "both" {
  if (/[^\x00-\x7F]/.test(w)) return "vi";
  const base = w.toLowerCase().replace(/['’].*$/, "");
  return VI_SYLLABLE.test(base) ? "both" : "en";
}

/** Splits text into runs to read in Vietnamese or English. A run is English only if it has a sure English word. */
export function splitByLanguage(text: string): { lang: "vi" | "en"; text: string }[] {
  const words = [...text.matchAll(WORD)].map((m) => ({ start: m.index!, end: m.index! + m[0].length, lang: wordLang(m[0]) }));
  const runs: { lang: "vi" | "en"; start: number; end: number }[] = [];
  // group consecutive words that are not Vietnamese-only; such a group is English if it has a sure English word
  let i = 0;
  while (i < words.length) {
    if (words[i].lang === "vi") { i++; continue; }
    let j = i;
    // stay in one run while the next word is not Vietnamese-only and no sentence ends in between
    while (j + 1 < words.length && words[j + 1].lang !== "vi" && !/[.!?…:;“”"\n]/.test(text.slice(words[j].end, words[j + 1].start))) j++;
    if (words.slice(i, j + 1).some((w) => w.lang === "en")) runs.push({ lang: "en", start: words[i].start, end: words[j].end });
    i = j + 1;
  }
  const out: { lang: "vi" | "en"; text: string }[] = [];
  let pos = 0;
  for (const r of runs) {
    // keep closing punctuation with the English run so its intonation ends the phrase
    let end = r.end;
    while (end < text.length && /[.,!?;:'’")\]]/.test(text[end])) end++;
    if (r.start > pos) out.push({ lang: "vi", text: text.slice(pos, r.start) });
    out.push({ lang: "en", text: text.slice(r.start, end) });
    pos = end;
  }
  if (pos < text.length) out.push({ lang: "vi", text: text.slice(pos) });
  // drop pieces with nothing to say, glue them to a neighbour
  return out.map((p) => ({ ...p, text: p.text.trim() })).filter((p) => /[A-Za-zÀ-ỹĐđ0-9]/.test(p.text));
}

/**
 * Like edgeSpeak, but English runs inside the text are read by a native English voice (Ava for Lan, Andrew for
 * Minh). Text without English goes straight to edgeSpeak.
 */
export async function edgeSpeakMixed(text: string, speaker: string, slow: boolean): Promise<Buffer> {
  const parts = splitByLanguage(text);
  if (!parts.some((p) => p.lang === "en")) return edgeSpeak(text, speaker, slow);
  const enVoice = EN_VOICE_FOR[speaker] || EN_VOICE_FOR.Lan;
  try {
    const mp3s = await Promise.all(
      parts.map((p) =>
        p.lang === "en"
          ? // an English piece that keeps failing is read by the Vietnamese voice rather than losing the sentence
            edgeSpeakEnglish(p.text, enVoice, slow).catch(() => edgeSpeak(p.text, speaker, slow))
          : edgeSpeak(p.text, speaker, slow, 3),
      ),
    );
    return Buffer.concat(mp3s);
  } catch {
    // Edge dropped too many pieces: the whole text in the Vietnamese voice, as before
    return edgeSpeak(text, speaker, slow);
  }
}

// ---------- VoiceStudio ----------
// VoiceStudio (github.com/debpalash/VoiceStudio): a local speech server, used when it runs next to this server.
//  - Podcast voices: its OpenAI-compatible speech (`POST /v1/audio/speech`), before the Edge / Google voices.
//  - Hearing the student: its OpenAI-compatible transcription (Whisper-class) re-reads what the offline
//    recogniser in the browser heard after "SmartStudy ơi", which mishears often.
// Not running (e.g. the hosted web app) = every call fails fast and the app keeps its old paths.
// Config: VOICESTUDIO_URL (default http://127.0.0.1:3900), OMNIVOICE_API_KEY (only for a remote server),
// VOICESTUDIO_VOICE_LAN / VOICESTUDIO_VOICE_MINH (voice ids from its Voices page; default "alloy", its built-in voice).

const base = () => (process.env.VOICESTUDIO_URL || "http://127.0.0.1:3900").replace(/\/+$/, "");
const auth = (): Record<string, string> => (process.env.OMNIVOICE_API_KEY ? { Authorization: `Bearer ${process.env.OMNIVOICE_API_KEY}` } : {});

let upAt = 0;
let up = false;
/** Is VoiceStudio answering? Checked at most every 30 s so a missing server costs nothing. */
export async function voiceStudioUp(): Promise<boolean> {
  if (Date.now() - upAt < 30_000) return up;
  upAt = Date.now();
  try {
    const r = await fetch(`${base()}/.well-known/voicestudio-speech`, { headers: auth(), signal: AbortSignal.timeout(800) });
    up = r.ok;
  } catch {
    up = false;
  }
  return up;
}

/** One podcast line in VoiceStudio's voice for the speaker; null when it is not running or fails. Timeout 120 s. */
export async function voiceStudioSpeak(text: string, speaker: string, slow: boolean): Promise<Buffer | null> {
  if (!(await voiceStudioUp())) return null;
  const voice = (speaker === "Minh" ? process.env.VOICESTUDIO_VOICE_MINH : process.env.VOICESTUDIO_VOICE_LAN) || "alloy";
  try {
    const r = await fetch(`${base()}/v1/audio/speech`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...auth() },
      body: JSON.stringify({ model: "omnivoice", input: text, voice, response_format: "mp3", ...(slow ? { speed: 0.9 } : {}) }),
      signal: AbortSignal.timeout(120_000),
    });
    if (!r.ok) return null;
    return Buffer.from(await r.arrayBuffer());
  } catch {
    return null;
  }
}

/** Vietnamese text of a short recording; `hint` (words on screen, commands) steers the spelling. Timeout ~120 s. */
export async function voiceStudioTranscribe(audio: Buffer, mime: string, hint: string): Promise<string> {
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(audio)], { type: mime }), mime.includes("wav") ? "speech.wav" : "speech.webm");
  form.append("language", "vi");
  if (hint) form.append("prompt", hint.slice(0, 600));
  const r = await fetch(`${base()}/v1/audio/transcriptions`, { method: "POST", headers: auth(), body: form, signal: AbortSignal.timeout(120_000) });
  if (!r.ok) throw new Error(`VoiceStudio ASR HTTP ${r.status}`);
  const data: any = await r.json().catch(() => ({}));
  return String(data?.text ?? "").trim();
}

export function registerVoiceStudioRoutes(app: Express) {
  app.get("/api/voice/status", async (_req, res) => {
    res.json({ voiceStudio: await voiceStudioUp() });
  });
  // body = the recorded phrase (WAV); ?hint= words to expect. 503 when VoiceStudio is not running.
  app.post("/api/voice/transcribe", express.raw({ type: ["audio/*", "application/octet-stream"], limit: "4mb" }), async (req, res) => {
    if (!(await voiceStudioUp())) return res.status(503).json({ error: "VoiceStudio chưa chạy" });
    const body = req.body as Buffer;
    if (!Buffer.isBuffer(body) || body.length < 1000) return res.status(400).json({ error: "Thiếu âm thanh" });
    try {
      const text = await voiceStudioTranscribe(body, String(req.headers["content-type"] || "audio/wav"), String(req.query.hint || ""));
      res.json({ text });
    } catch (e: any) {
      res.status(502).json({ error: String(e?.message || e).slice(0, 160) });
    }
  });
}
