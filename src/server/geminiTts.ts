// Gemini Text-to-Speech endpoint (POST /api/gemini-tts) for natural Vietnamese & English read-aloud.
// Uses @google/genai + the server's aiPool key rotation with an in-memory 200-entry LRU WAV cache.
import crypto from "crypto";
import type { Express, Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";
import { loadAiKeys, loadUserKeys, type AiClient } from "./aiPool";

const MAX_TEXT_CHARS = 800;
const LRU_MAX_ENTRIES = 200;
const DEFAULT_VOICE = "Kore";
const DEFAULT_SAMPLE_RATE = 24000;
const TTS_TIMEOUT_MS = 22_000;

// Latest Gemini TTS models supported by AI Studio, tried in priority order with automatic fallback.
const INTERACTIONS_TTS_MODELS = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"] as const;
const GENERATE_CONTENT_TTS_MODELS = [
  "gemini-2.5-flash-preview-tts",
  "gemini-3.8-flash-lite-tts",
  "gemini-3.8-flash-tts",
] as const;

const wavCache = new Map<string, Buffer>();
const inflight = new Map<string, Promise<Buffer>>();
const audioAiClients = new Map<string, GoogleGenAI>();

function getLru(key: string): Buffer | undefined {
  const hit = wavCache.get(key);
  if (!hit) return undefined;
  // Refresh recency for true LRU eviction
  wavCache.delete(key);
  wavCache.set(key, hit);
  return hit;
}

function setLru(key: string, value: Buffer): void {
  if (wavCache.has(key)) {
    wavCache.delete(key);
  } else if (wavCache.size >= LRU_MAX_ENTRIES) {
    const oldest = wavCache.keys().next().value;
    if (oldest !== undefined) wavCache.delete(oldest);
  }
  wavCache.set(key, value);
}

function hashCacheKey(text: string, voice: string, lang: string): string {
  return crypto.createHash("sha256").update(`${voice}|${lang}|${text}`).digest("hex");
}

/** Wraps raw 16-bit mono PCM in a standard 44-byte WAV header; leaves existing RIFF/WAV intact. */
export function ensureWavBuffer(raw: Buffer, mimeType = ""): Buffer {
  if (raw.length >= 12 && raw.subarray(0, 4).toString("ascii") === "RIFF") {
    return raw;
  }
  const rateMatch = /rate=(\d+)/i.exec(mimeType);
  const sampleRate = rateMatch ? Math.max(8000, Math.min(96000, Number(rateMatch[1]) || DEFAULT_SAMPLE_RATE)) : DEFAULT_SAMPLE_RATE;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + raw.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(raw.length, 40);
  return Buffer.concat([header, raw]);
}

function getAudioAiClient(apiKey: string, baseUrl?: string): GoogleGenAI {
  const mapKey = `${apiKey}|${baseUrl || ""}`;
  let client = audioAiClients.get(mapKey);
  if (!client) {
    client = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: { "User-Agent": "aistudio-build" },
        timeout: TTS_TIMEOUT_MS,
        ...(baseUrl ? { baseUrl } : {}),
      },
    });
    audioAiClients.set(mapKey, client);
  }
  return client;
}

function getGeminiPoolKeys(): Array<{ apiKey: string; baseUrl?: string }> {
  const seen = new Set<string>();
  const out: Array<{ apiKey: string; baseUrl?: string }> = [];
  for (const entry of [...loadUserKeys(), ...loadAiKeys()]) {
    if (entry.type !== "gemini" || !entry.apiKey || seen.has(entry.apiKey)) continue;
    seen.add(entry.apiKey);
    out.push({ apiKey: entry.apiKey, baseUrl: entry.baseUrl });
  }
  const envKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (envKey && !seen.has(envKey)) {
    out.push({ apiKey: envKey });
  }
  return out;
}

function extractInlineAudio(resp: any): { data: string; mimeType: string } | null {
  const parts = resp?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return null;
  for (const part of parts) {
    const inline = part?.inlineData;
    if (inline && typeof inline.data === "string" && inline.data.length > 0) {
      return { data: inline.data, mimeType: String(inline.mimeType || "") };
    }
  }
  return null;
}

async function synthesizeViaInteractions(text: string, langTag: string, voiceName: string): Promise<Buffer | null> {
  const keys = getGeminiPoolKeys();
  if (!keys.length) return null;
  const isEn = /^en/i.test(langTag);
  const style = isEn
    ? "Clear, natural, warm tutor voice at a comfortable pace for students"
    : "Giọng tiếng Việt chuẩn, tự nhiên, rõ ràng, tốc độ vừa phải cho học sinh";

  for (const model of INTERACTIONS_TTS_MODELS) {
    for (const keyEntry of keys) {
      try {
        const client = getAudioAiClient(keyEntry.apiKey, keyEntry.baseUrl);
        if (!client.interactions || typeof client.interactions.create !== "function") {
          return null;
        }
        const interaction: any = await client.interactions.create({
          model,
          input: [
            {
              type: "text",
              text,
              annotations: [{ type: "speech_metadata", style }],
            },
          ],
          response_format: { type: "audio" },
          generation_config: {
            speech_config: [{ language: isEn ? "en-US" : "vi-VN", voice: voiceName }],
          },
          store: false,
        } as any);
        const outAudio = interaction?.output_audio;
        if (outAudio?.data && typeof outAudio.data === "string") {
          return ensureWavBuffer(Buffer.from(outAudio.data, "base64"), String(outAudio.mime_type || ""));
        }
      } catch (err: any) {
        const msg = String(err?.message || err);
        const st = Number(err?.status ?? err?.code ?? 0);
        // If this model is 404/unsupported, move to next model right away rather than burning every key
        if (st === 404 || /not found|not supported/i.test(msg)) {
          break;
        }
      }
    }
  }
  return null;
}

async function synthesizeViaGenerateContent(
  ai: AiClient,
  text: string,
  langTag: string,
  voiceName: string,
): Promise<Buffer | null> {
  const isEn = /^en/i.test(langTag);
  const promptText = isEn
    ? `Read clearly and naturally in English at a comfortable pace for students: ${text}`
    : `Đọc bằng giọng tiếng Việt chuẩn, tự nhiên, rõ ràng, tốc độ vừa phải cho học sinh: ${text}`;

  for (const model of GENERATE_CONTENT_TTS_MODELS) {
    try {
      const resp = await ai.models.generateContent({
        model,
        contents: [{ parts: [{ text: promptText }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });
      const inline = extractInlineAudio(resp);
      if (inline) {
        return ensureWavBuffer(Buffer.from(inline.data, "base64"), inline.mimeType);
      }
    } catch {
      // Try next Gemini TTS model
    }
  }
  return null;
}

async function synthesizeGeminiWav(ai: AiClient, text: string, lang: string, voice: string): Promise<Buffer> {
  const key = hashCacheKey(text, voice, lang);
  const cached = getLru(key);
  if (cached) return cached;

  let job = inflight.get(key);
  if (!job) {
    job = (async () => {
      // Try v1beta Interactions TTS (gemini-3.8-flash-lite-tts / gemini-3.8-flash-tts) first,
      // then fall back to generateContent TTS via aiPool (gemini-2.5-flash-preview-tts, etc.)
      const wav =
        (await synthesizeViaInteractions(text, lang, voice)) ??
        (await synthesizeViaGenerateContent(ai, text, lang, voice));
      if (!wav || wav.length <= 44) {
        throw new Error("Gemini TTS unavailable");
      }
      setLru(key, wav);
      return wav;
    })().finally(() => {
      inflight.delete(key);
    });
    inflight.set(key, job);
  }
  return job;
}

export function registerGeminiTtsRoutes(app: Express, ai: AiClient): void {
  app.post("/api/gemini-tts", async (req: Request, res: Response) => {
    try {
      const rawText = typeof req.body?.text === "string" ? req.body.text : "";
      const cleanText = rawText.replace(/\s+/g, " ").trim().slice(0, MAX_TEXT_CHARS);
      if (!cleanText) {
        return res.status(400).json({ error: "Thiếu nội dung văn bản cần đọc." });
      }
      const rawLang = typeof req.body?.lang === "string" ? req.body.lang.trim() : "vi-VN";
      const lang = /^en/i.test(rawLang) ? "en-US" : "vi-VN";
      const rawVoice = typeof req.body?.voice === "string" ? req.body.voice.trim() : "";
      const voice = /^[A-Za-z][A-Za-z0-9_-]{1,24}$/.test(rawVoice) ? rawVoice : DEFAULT_VOICE;

      const wav = await synthesizeGeminiWav(ai, cleanText, lang, voice);
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Cache-Control", "public, max-age=86400");
      return res.send(wav);
    } catch (err: any) {
      console.warn("POST /api/gemini-tts failed:", err?.message || err);
      return res.status(503).json({ error: "Gemini TTS tạm thời không khả dụng." });
    }
  });
}
