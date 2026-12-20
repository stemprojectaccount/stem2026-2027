// Gemini Text-to-Speech endpoints:
//   POST /api/gemini-tts        -> returns audio/wav (200-entry LRU cache, direct GoogleGenAI)
//   GET  /api/gemini-tts/health -> live diagnostic probe per model/key (keys masked to last 4 chars)
import crypto from "crypto";
import type { Express, Request, Response } from "express";
import { GoogleGenAI } from "@google/genai";
import { loadAiKeys, loadUserKeys } from "./aiPool";

const MAX_TEXT_CHARS = 800;
const LRU_MAX_ENTRIES = 200;
const DEFAULT_VOICE = "Kore";
const DEFAULT_SAMPLE_RATE = 24000;
const TTS_TIMEOUT_MS = 22_000;
const DEFAULT_QUOTA_COOLDOWN_MS = 60_000;

export type GeminiTtsErrorReason =
  | "no_key"
  | "quota"
  | "model_not_found"
  | "permission"
  | "timeout"
  | "no_audio"
  | "unknown";

type TtsSurface = "interactions" | "generateContent";

interface TtsTarget {
  surface: TtsSurface;
  model: string;
}

// Valid Gemini TTS targets according to current Gemini API docs & @google/genai 2.32.x:
// 1) v1beta Interactions API TTS models (gemini-3.8-flash-lite-tts, gemini-3.8-flash-tts)
// 2) Standard generateContent TTS models (gemini-2.5-flash-preview-tts, gemini-2.5-pro-preview-tts)
// Any target returning 404/unsupported is automatically disabled for the rest of the server session.
const TTS_TARGETS: readonly TtsTarget[] = [
  { surface: "interactions", model: "gemini-3.8-flash-lite-tts" },
  { surface: "interactions", model: "gemini-3.8-flash-tts" },
  { surface: "generateContent", model: "gemini-2.5-flash-preview-tts" },
  { surface: "generateContent", model: "gemini-2.5-pro-preview-tts" },
];

interface KeyEntry {
  apiKey: string;
  source: string;
  baseUrl?: string;
}

interface AttemptLog {
  surface: TtsSurface;
  model: string;
  key: string;
  source: string;
  status: number;
  reason: GeminiTtsErrorReason;
  retryAfterSec?: number;
  message: string;
}

class GeminiTtsError extends Error {
  reason: GeminiTtsErrorReason;
  retryAfterSec?: number;
  attempts: AttemptLog[];

  constructor(message: string, reason: GeminiTtsErrorReason, attempts: AttemptLog[], retryAfterSec?: number) {
    super(message);
    this.name = "GeminiTtsError";
    this.reason = reason;
    this.attempts = attempts;
    this.retryAfterSec = retryAfterSec;
  }
}

const wavCache = new Map<string, Buffer>();
const inflight = new Map<string, Promise<Buffer>>();
const clientsCache = new Map<string, GoogleGenAI>();

// Session-scoped circuit breakers
const disabledTargets = new Set<string>(); // `${surface}:${model}` returning 404 / unsupported
const deadKeys = new Set<string>(); // apiKey returning 401 / 403 / invalid key
const pairCooldownUntil = new Map<string, number>(); // `${apiKey}|${surface}:${model}` -> epoch ms

let cachedSdkHasInteractions: boolean | null = null;
function detectSdkHasInteractions(): boolean {
  if (cachedSdkHasInteractions !== null) return cachedSdkHasInteractions;
  try {
    const probe = new GoogleGenAI({ apiKey: "probe-check-only", apiVersion: "v1beta" });
    cachedSdkHasInteractions = Boolean(probe.interactions && typeof probe.interactions.create === "function");
  } catch {
    cachedSdkHasInteractions = false;
  }
  return cachedSdkHasInteractions;
}

function maskKey(apiKey: string): string {
  const clean = apiKey.trim();
  if (clean.length <= 4) return "****";
  return `***${clean.slice(-4)}`;
}

function sanitizeMessage(raw: string, apiKey?: string): string {
  let msg = String(raw || "").replace(/\s+/g, " ").trim();
  if (apiKey && apiKey.length >= 8) {
    msg = msg.split(apiKey).join(maskKey(apiKey));
  }
  msg = msg.replace(/AIza[0-9A-Za-z_-]{10,}/g, (m) => maskKey(m));
  return msg.slice(0, 200);
}

function targetId(t: TtsTarget): string {
  return `${t.surface}:${t.model}`;
}

function cooldownKey(apiKey: string, t: TtsTarget): string {
  return `${apiKey}|${targetId(t)}`;
}

function getLru(key: string): Buffer | undefined {
  const hit = wavCache.get(key);
  if (!hit) return undefined;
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
  const sampleRate = rateMatch
    ? Math.max(8000, Math.min(96000, Number(rateMatch[1]) || DEFAULT_SAMPLE_RATE))
    : DEFAULT_SAMPLE_RATE;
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

function getDirectClient(apiKey: string, apiVersion: "v1beta" | "default", baseUrl?: string): GoogleGenAI {
  const mapKey = `${apiKey}|${apiVersion}|${baseUrl || ""}`;
  let client = clientsCache.get(mapKey);
  if (!client) {
    client = new GoogleGenAI({
      apiKey,
      ...(apiVersion === "v1beta" ? { apiVersion: "v1beta" } : {}),
      httpOptions: {
        headers: { "User-Agent": "aistudio-build" },
        timeout: TTS_TIMEOUT_MS,
        ...(baseUrl ? { baseUrl } : {}),
      },
    });
    clientsCache.set(mapKey, client);
  }
  return client;
}

/** Collects direct Gemini API keys: process.env.GEMINI_API_KEY first, then other env & aiPool Gemini keys (deduped). */
function getDirectGeminiKeys(): KeyEntry[] {
  const seen = new Set<string>();
  const out: KeyEntry[] = [];

  const pushKey = (apiKey: string, source: string, baseUrl?: string) => {
    const clean = String(apiKey || "").trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    out.push({ apiKey: clean, source, baseUrl });
  };

  pushKey(process.env.GEMINI_API_KEY || "", "env:GEMINI_API_KEY");
  pushKey(process.env.API_KEY || "", "env:API_KEY");
  pushKey(process.env.GOOGLE_API_KEY || "", "env:GOOGLE_API_KEY");

  for (const entry of [...loadUserKeys(), ...loadAiKeys()]) {
    if (entry.type !== "gemini" || !entry.apiKey) continue;
    pushKey(entry.apiKey, entry.name || "aiPool", entry.baseUrl);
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

function extractInteractionAudio(interaction: any): { data: string; mimeType: string } | null {
  const direct = interaction?.output_audio;
  if (direct?.data && typeof direct.data === "string" && direct.data.length > 0) {
    return { data: direct.data, mimeType: String(direct.mime_type || "") };
  }
  const steps = interaction?.steps;
  if (Array.isArray(steps)) {
    for (let i = steps.length - 1; i >= 0; i--) {
      const content = steps[i]?.content;
      if (!Array.isArray(content)) continue;
      for (const item of content) {
        if (item?.type === "audio" && typeof item.data === "string" && item.data.length > 0) {
          return { data: item.data, mimeType: String(item.mime_type || "") };
        }
      }
    }
  }
  return null;
}

function parseRetryDelaySec(err: any, rawMsg: string): number | undefined {
  const headerVal = err?.headers?.get?.("retry-after") ?? err?.response?.headers?.["retry-after"];
  if (headerVal) {
    const n = Number(headerVal);
    if (Number.isFinite(n) && n > 0) return Math.ceil(n);
  }
  const m1 = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i.exec(rawMsg);
  if (m1) return Math.ceil(Number(m1[1]));
  const m2 = /retry\s+in\s+(\d+(?:\.\d+)?)\s*s/i.exec(rawMsg);
  if (m2) return Math.ceil(Number(m2[1]));
  const details = err?.errorDetails ?? err?.details;
  if (Array.isArray(details)) {
    for (const d of details) {
      if (typeof d?.retryDelay === "string") {
        const m = /(\d+(?:\.\d+)?)s/.exec(d.retryDelay);
        if (m) return Math.ceil(Number(m[1]));
      }
    }
  }
  return undefined;
}

function classifyError(err: any, apiKey: string): {
  status: number;
  reason: GeminiTtsErrorReason;
  retryAfterSec?: number;
  message: string;
} {
  const rawMsg = String(err?.message || err || "");
  const message = sanitizeMessage(rawMsg, apiKey);
  if (err?.isTimeout || err?.name === "AbortError" || /timed?\s*out|timeout|aborted/i.test(rawMsg)) {
    return { status: 504, reason: "timeout", message: message || "Request timed out" };
  }
  let status = Number(err?.status ?? err?.statusCode ?? err?.code ?? err?.response?.status ?? 0);
  if (!Number.isFinite(status) || status <= 0) {
    const m = /\b(4\d\d|5\d\d)\b/.exec(rawMsg);
    status = m ? Number(m[1]) : 0;
  }
  const lower = rawMsg.toLowerCase();

  if (status === 429 || /resource_exhausted|quota|rate limit|too many requests/.test(lower)) {
    const retryAfterSec = parseRetryDelaySec(err, rawMsg) ?? Math.ceil(DEFAULT_QUOTA_COOLDOWN_MS / 1000);
    return { status: status || 429, reason: "quota", retryAfterSec, message };
  }
  if (status === 404 || /not_found|is not found|does not exist|model .* not found|unsupported model/.test(lower)) {
    return { status: status || 404, reason: "model_not_found", message };
  }
  if (
    status === 401 ||
    status === 403 ||
    /permission_denied|api_key_invalid|api key not valid|unauthenticated|forbidden|unauthorized/.test(lower)
  ) {
    return { status: status || 403, reason: "permission", message };
  }
  return { status, reason: "unknown", message };
}

async function withTimeout<T>(fn: (signal: AbortSignal) => Promise<T>, timeoutMs: number): Promise<T> {
  const ctrl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      ctrl.abort();
      reject(Object.assign(new Error(`Gemini TTS timeout after ${timeoutMs}ms`), { status: 504, isTimeout: true }));
    }, timeoutMs);
  });
  try {
    return await Promise.race([fn(ctrl.signal), timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callTargetOnce(
  target: TtsTarget,
  keyEntry: KeyEntry,
  text: string,
  lang: string,
  voiceName: string,
): Promise<Buffer> {
  const isEn = /^en/i.test(lang);

  if (target.surface === "interactions") {
    if (!detectSdkHasInteractions()) {
      throw Object.assign(new Error("SDK @google/genai does not expose client.interactions.create"), { status: 404 });
    }
    const client = getDirectClient(keyEntry.apiKey, "v1beta", keyEntry.baseUrl);
    const style = isEn
      ? "Clear, natural, warm tutor voice at a comfortable pace for students"
      : "Giọng tiếng Việt chuẩn, tự nhiên, rõ ràng, tốc độ vừa phải cho học sinh";

    const interaction: any = await withTimeout(
      (signal) =>
        client.interactions.create(
          {
            model: target.model,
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
          } as any,
          { timeout_ms: TTS_TIMEOUT_MS, fetchOptions: { signal } } as any,
        ),
      TTS_TIMEOUT_MS,
    );

    const outAudio = extractInteractionAudio(interaction);
    if (outAudio) {
      return ensureWavBuffer(Buffer.from(outAudio.data, "base64"), outAudio.mimeType);
    }
    throw Object.assign(new Error("Interactions response contained no output_audio"), { isNoAudio: true });
  }

  // Standard generateContent TTS surface (gemini-2.5-flash-preview-tts, gemini-2.5-pro-preview-tts)
  const client = getDirectClient(keyEntry.apiKey, "default", keyEntry.baseUrl);
  const promptText = isEn
    ? `Read clearly and naturally in English at a comfortable pace for students: ${text}`
    : `Đọc bằng giọng tiếng Việt chuẩn, tự nhiên, rõ ràng, tốc độ vừa phải cho học sinh: ${text}`;

  const resp: any = await withTimeout(
    (signal) =>
      client.models.generateContent({
        model: target.model,
        contents: [{ parts: [{ text: promptText }] }],
        config: {
          abortSignal: signal,
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      } as any),
    TTS_TIMEOUT_MS,
  );

  const inline = extractInlineAudio(resp);
  if (inline) {
    return ensureWavBuffer(Buffer.from(inline.data, "base64"), inline.mimeType);
  }
  throw Object.assign(new Error("generateContent response contained no inlineData audio"), { isNoAudio: true });
}

function pickSummaryReason(attempts: AttemptLog[], hadKeys: boolean): {
  reason: GeminiTtsErrorReason;
  retryAfterSec?: number;
} {
  if (!hadKeys) return { reason: "no_key" };
  if (attempts.length === 0) {
    const now = Date.now();
    let minRemSec: number | undefined;
    for (const until of pairCooldownUntil.values()) {
      if (until > now) {
        const rem = Math.ceil((until - now) / 1000);
        minRemSec = minRemSec === undefined ? rem : Math.min(minRemSec, rem);
      }
    }
    if (minRemSec !== undefined) return { reason: "quota", retryAfterSec: minRemSec };
    if (deadKeys.size > 0) return { reason: "permission" };
    if (disabledTargets.size >= TTS_TARGETS.length) return { reason: "model_not_found" };
    return { reason: "unknown" };
  }

  const reasons = new Set(attempts.map((a) => a.reason));
  if (reasons.has("quota")) {
    const secs = attempts.map((a) => a.retryAfterSec).filter((n): n is number => typeof n === "number" && n > 0);
    return { reason: "quota", retryAfterSec: secs.length ? Math.min(...secs) : 60 };
  }
  if (reasons.size === 1) {
    return { reason: attempts[0].reason };
  }
  if (reasons.has("permission")) return { reason: "permission" };
  if (reasons.has("timeout")) return { reason: "timeout" };
  if (reasons.has("no_audio")) return { reason: "no_audio" };
  if (reasons.has("model_not_found")) return { reason: "model_not_found" };
  return { reason: "unknown" };
}

async function synthesizeGeminiWav(text: string, lang: string, voice: string): Promise<Buffer> {
  const cacheKey = hashCacheKey(text, voice, lang);
  const cached = getLru(cacheKey);
  if (cached) return cached;

  let job = inflight.get(cacheKey);
  if (!job) {
    job = (async () => {
      const keys = getDirectGeminiKeys();
      if (keys.length === 0) {
        console.warn("[GeminiTTS] No Gemini API key configured (process.env.GEMINI_API_KEY and aiPool empty)");
        throw new GeminiTtsError("Thiếu GEMINI_API_KEY cho Gemini TTS.", "no_key", []);
      }

      const attempts: AttemptLog[] = [];
      const now = Date.now();

      for (const target of TTS_TARGETS) {
        const id = targetId(target);
        if (disabledTargets.has(id)) continue;
        if (target.surface === "interactions" && !detectSdkHasInteractions()) {
          disabledTargets.add(id);
          continue;
        }

        for (const keyEntry of keys) {
          if (deadKeys.has(keyEntry.apiKey)) continue;
          const pKey = cooldownKey(keyEntry.apiKey, target);
          const cooldownUntil = pairCooldownUntil.get(pKey) || 0;
          if (cooldownUntil > now) {
            attempts.push({
              surface: target.surface,
              model: target.model,
              key: maskKey(keyEntry.apiKey),
              source: keyEntry.source,
              status: 429,
              reason: "quota",
              retryAfterSec: Math.max(1, Math.ceil((cooldownUntil - now) / 1000)),
              message: "Key đang trong thời gian nghỉ (cooldown sau 429) cho model này.",
            });
            continue;
          }

          try {
            const wav = await callTargetOnce(target, keyEntry, text, lang, voice);
            if (wav && wav.length > 44) {
              setLru(cacheKey, wav);
              return wav;
            }
            const logEntry: AttemptLog = {
              surface: target.surface,
              model: target.model,
              key: maskKey(keyEntry.apiKey),
              source: keyEntry.source,
              status: 200,
              reason: "no_audio",
              message: "Phản hồi thành công nhưng không có dữ liệu âm thanh.",
            };
            attempts.push(logEntry);
            console.warn(
              `[GeminiTTS] ${logEntry.surface} model=${logEntry.model} key=${logEntry.key} status=200 reason=no_audio msg=${logEntry.message}`,
            );
          } catch (err: any) {
            if (err?.isNoAudio) {
              const logEntry: AttemptLog = {
                surface: target.surface,
                model: target.model,
                key: maskKey(keyEntry.apiKey),
                source: keyEntry.source,
                status: 200,
                reason: "no_audio",
                message: sanitizeMessage(err.message, keyEntry.apiKey),
              };
              attempts.push(logEntry);
              console.warn(
                `[GeminiTTS] ${logEntry.surface} model=${logEntry.model} key=${logEntry.key} status=200 reason=no_audio msg=${logEntry.message}`,
              );
              continue;
            }

            const info = classifyError(err, keyEntry.apiKey);
            const logEntry: AttemptLog = {
              surface: target.surface,
              model: target.model,
              key: maskKey(keyEntry.apiKey),
              source: keyEntry.source,
              status: info.status,
              reason: info.reason,
              retryAfterSec: info.retryAfterSec,
              message: info.message,
            };
            attempts.push(logEntry);
            console.warn(
              `[GeminiTTS] ${logEntry.surface} model=${logEntry.model} key=${logEntry.key} status=${logEntry.status} reason=${logEntry.reason} msg=${logEntry.message}`,
            );

            if (info.reason === "model_not_found") {
              disabledTargets.add(id);
              break; // Skip this model for the rest of the session
            }
            if (info.reason === "permission") {
              deadKeys.add(keyEntry.apiKey);
              continue; // Drop this key, try next key
            }
            if (info.reason === "quota") {
              const cooldownMs = Math.max(15_000, Math.min(300_000, (info.retryAfterSec ?? 60) * 1000));
              pairCooldownUntil.set(pKey, Date.now() + cooldownMs);
              continue; // Rest this key for this model, try next key or next model
            }
          }
        }
      }

      const summary = pickSummaryReason(attempts, keys.length > 0);
      throw new GeminiTtsError("Gemini TTS tạm thời không khả dụng.", summary.reason, attempts, summary.retryAfterSec);
    })().finally(() => {
      inflight.delete(cacheKey);
    });
    inflight.set(cacheKey, job);
  }
  return job;
}

export function registerGeminiTtsRoutes(app: Express): void {
  app.get("/api/gemini-tts/health", async (_req: Request, res: Response) => {
    const hasEnvGeminiApiKey = Boolean(String(process.env.GEMINI_API_KEY || "").trim());
    const keys = getDirectGeminiKeys();
    const sdkHasInteractions = detectSdkHasInteractions();
    const probeText = "Xin chào";

    if (keys.length === 0) {
      return res.status(200).json({
        ok: false,
        reason: "no_key" as GeminiTtsErrorReason,
        workingModel: null,
        workingSurface: null,
        workingModels: [],
        hasEnvGeminiApiKey,
        keyCount: 0,
        sdkHasInteractions,
        errors: [],
      });
    }

    const workingModels: Array<{ surface: TtsSurface; model: string; key: string; audioBytes: number }> = [];
    const errors: AttemptLog[] = [];

    for (const target of TTS_TARGETS) {
      for (const keyEntry of keys) {
        try {
          const wav = await callTargetOnce(target, keyEntry, probeText, "vi-VN", DEFAULT_VOICE);
          if (wav && wav.length > 44) {
            workingModels.push({
              surface: target.surface,
              model: target.model,
              key: maskKey(keyEntry.apiKey),
              audioBytes: wav.length,
            });
            break; // Found a working key for this model; move to probe next model
          }
          errors.push({
            surface: target.surface,
            model: target.model,
            key: maskKey(keyEntry.apiKey),
            source: keyEntry.source,
            status: 200,
            reason: "no_audio",
            message: "No audio bytes returned",
          });
        } catch (err: any) {
          const info = err?.isNoAudio
            ? { status: 200, reason: "no_audio" as GeminiTtsErrorReason, message: sanitizeMessage(err.message, keyEntry.apiKey) }
            : classifyError(err, keyEntry.apiKey);
          const entry: AttemptLog = {
            surface: target.surface,
            model: target.model,
            key: maskKey(keyEntry.apiKey),
            source: keyEntry.source,
            status: info.status,
            reason: info.reason,
            retryAfterSec: info.retryAfterSec,
            message: info.message,
          };
          errors.push(entry);
          console.warn(
            `[GeminiTTS/health] ${entry.surface} model=${entry.model} key=${entry.key} status=${entry.status} reason=${entry.reason} msg=${entry.message}`,
          );
          if (info.reason === "model_not_found") break;
        }
      }
    }

    const primary = workingModels[0] ?? null;
    const summary = primary ? null : pickSummaryReason(errors, true);
    return res.status(200).json({
      ok: Boolean(primary),
      reason: summary?.reason ?? null,
      workingModel: primary?.model ?? null,
      workingSurface: primary?.surface ?? null,
      workingModels,
      hasEnvGeminiApiKey,
      keyCount: keys.length,
      keys: keys.map((k) => ({ source: k.source, key: maskKey(k.apiKey) })),
      sdkHasInteractions,
      errors,
    });
  });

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

      const wav = await synthesizeGeminiWav(cleanText, lang, voice);
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Cache-Control", "public, max-age=86400");
      return res.send(wav);
    } catch (err: any) {
      const reason: GeminiTtsErrorReason = err instanceof GeminiTtsError ? err.reason : "unknown";
      const retryAfterSec = err instanceof GeminiTtsError ? err.retryAfterSec : undefined;
      if (reason === "quota" && retryAfterSec) {
        res.setHeader("Retry-After", String(retryAfterSec));
        res.setHeader("Access-Control-Expose-Headers", "Retry-After");
      }
      console.warn(`POST /api/gemini-tts 503 reason=${reason}${retryAfterSec ? ` retryAfter=${retryAfterSec}s` : ""}`);
      return res.status(503).json({
        error: "Gemini TTS tạm thời không khả dụng.",
        reason,
        ...(retryAfterSec ? { retryAfterSec } : {}),
      });
    }
  });
}
