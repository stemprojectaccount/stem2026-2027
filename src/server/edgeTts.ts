// Natural Vietnamese voices (Microsoft Edge "Read aloud" neural voices: HoaiMy, NamMinh). Free and keyless,
// but it is an unofficial endpoint: in tests (24/11/2026) about 1 in 3 Vietnamese requests closed without
// audio after ~2.7 s, so each request is retried. Callers fall back to the older voices when this throws.
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import type { Express } from "express";
import express from "express";

export const EDGE_VOICES = {
  Lan: "vi-VN-HoaiMyNeural",
  Minh: "vi-VN-NamMinhNeural",
  "en-US": "en-US-AvaNeural",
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
