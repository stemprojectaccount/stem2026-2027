// Native on-device AI for the desktop app: llama.cpp through node-llama-cpp, run in an Electron utility
// process so a long answer never freezes the window. Measured on a GTX 1650 laptop with Qwen3 1.7B:
// WebAssembly in the page 4.3 tok/s, native CPU 4.3, native Vulkan on both GPUs 6.5, Vulkan on the
// discrete GPU only 51 tok/s. So on start we look for a discrete GPU and ask the main process to restart
// us with GGML_VK_VISIBLE_DEVICES pointing at it (the variable is only read when Vulkan starts).
// Messages: see desktop/llm.ts.
import fs from "fs";
import path from "path";

type Msg =
  | { type: "status"; rid: number; url: string }
  | { type: "download"; rid: number; url: string }
  | { type: "warm"; rid: number; url: string }
  | { type: "chat"; rid: number; url: string; system: string; history: { role: "user" | "assistant"; content: string }[]; prompt: string; maxTokens: number; temperature: number }
  | { type: "abort"; rid: number };

const port = (process as any).parentPort as { on(e: "message", cb: (e: { data: Msg }) => void): void; postMessage(m: unknown): void };
const send = (m: unknown) => port.postMessage(m);
const MODELS = process.env.SS_MODELS_DIR!;
const nameOf = (url: string) => decodeURIComponent(url.split("/").pop()!.split("?")[0]);
// the marker holds the downloaded entry file (split models: part 1), written only after the last byte
const doneMark = (url: string) => path.join(MODELS, nameOf(url) + ".ok");
// the full installer ships the default model in resources/models (scripts/build-desktop.cjs)
const bundled = (url: string) => path.join(process.env.SS_BUNDLED_MODELS ?? "", nameOf(url));
const isReady = (url: string) => fs.existsSync(doneMark(url)) || (!!process.env.SS_BUNDLED_MODELS && fs.existsSync(bundled(url)));
const fileOf = (url: string) => (fs.existsSync(doneMark(url)) ? fs.readFileSync(doneMark(url), "utf8") : bundled(url));

// discrete GPUs first; integrated Intel / basic adapters only when nothing else exists
const DISCRETE = /nvidia|geforce|rtx|gtx|quadro|radeon(?!.*vega 8)|arc a\d/i;

let llamaP: Promise<any> | null = null;
let loaded: { url: string; model: any; ctx: any; seq: any } | null = null;
const aborts = new Map<number, AbortController>();

async function llama() {
  return (llamaP ??= (async () => {
    const { getLlama } = await import("node-llama-cpp");
    try {
      const l = await getLlama({ gpu: "vulkan", build: "never" });
      const names: string[] = (await l.getGpuDeviceNames()) ?? [];
      const pick = names.findIndex((n) => DISCRETE.test(n));
      if (!process.env.GGML_VK_VISIBLE_DEVICES && names.length > 1 && pick >= 0) {
        send({ type: "restart", env: { GGML_VK_VISIBLE_DEVICES: String(pick) } });
        await new Promise(() => {}); // the main process kills and restarts us
      }
      send({ type: "log", text: `Vulkan: ${names.join(", ")}` });
      return l;
    } catch (e: any) {
      send({ type: "log", text: `Vulkan unavailable, CPU only: ${e?.message}` });
      return getLlama({ gpu: false, build: "never" });
    }
  })());
}

async function load(url: string) {
  if (loaded?.url === url) return loaded;
  if (loaded) {
    await loaded.ctx.dispose();
    await loaded.model.dispose();
    loaded = null;
  }
  const l = await llama();
  const model = await l.loadModel({ modelPath: fileOf(url) });
  // 4 GB cards cannot hold the 4B model plus a 4096 context next to the app UI: take what fits
  const ctx = await model.createContext({ contextSize: { min: 1024, max: 4096 } });
  loaded = { url, model, ctx, seq: ctx.getSequence() };
  return loaded;
}

async function handle(m: Msg) {
  if (m.type === "abort") return aborts.get(m.rid)?.abort();
  try {
    if (m.type === "status") return send({ rid: m.rid, ok: true, value: isReady(m.url) });
    if (m.type === "warm") return await load(m.url), send({ rid: m.rid, ok: true, value: true });
    if (m.type === "download") {
      if (isReady(m.url)) return send({ rid: m.rid, ok: true, value: true });
      const { createModelDownloader } = await import("node-llama-cpp");
      fs.mkdirSync(MODELS, { recursive: true });
      let lastPct = -1; // one message per percent, not per network chunk (each one re-rendered the chat)
      const d = await createModelDownloader({
        modelUri: m.url,
        dirPath: MODELS,
        skipExisting: true,
        deleteTempFileOnCancel: false, // a broken connection resumes next time instead of starting over
        onProgress: ({ totalSize, downloadedSize }: { totalSize: number; downloadedSize: number }) => {
          const pct = totalSize ? Math.floor((downloadedSize / totalSize) * 100) : 0;
          if (pct !== lastPct) send({ rid: m.rid, progress: (lastPct = pct) });
        },
      });
      await d.download();
      fs.writeFileSync(doneMark(m.url), d.entrypointFilePath);
      return send({ rid: m.rid, ok: true, value: true });
    }
    if (m.type === "chat") {
      const { LlamaChatSession } = await import("node-llama-cpp");
      const { seq } = await load(m.url);
      const ac = new AbortController();
      aborts.set(m.rid, ac);
      const session = new LlamaChatSession({ contextSequence: seq, autoDisposeSequence: false });
      session.setChatHistory([
        { type: "system", text: m.system },
        ...m.history.map((h) => (h.role === "user" ? { type: "user" as const, text: h.content } : { type: "model" as const, response: [h.content] })),
      ]);
      try {
        const text = await session.prompt(m.prompt, {
          maxTokens: m.maxTokens,
          temperature: m.temperature,
          topP: 0.9,
          repeatPenalty: { penalty: 1.15 },
          // Qwen3.5 ignores /no_think and spends every token on hidden reasoning, leaving an empty answer
          budgets: { thoughtTokens: 0 },
          signal: ac.signal,
          stopOnAbortSignal: true,
          onTextChunk: (t: string) => send({ rid: m.rid, chunk: t }),
        });
        send({ rid: m.rid, ok: true, value: text });
      } finally {
        aborts.delete(m.rid);
        session.dispose({ disposeSequence: false });
        await seq.clearHistory();
      }
    }
  } catch (e: any) {
    send({ rid: (m as any).rid, ok: false, error: String(e?.message ?? e) });
  }
}

// one request at a time: the model and its context are shared
let queue = Promise.resolve();
port.on("message", (e) => {
  if (e.data.type === "abort") return void handle(e.data);
  queue = queue.then(() => handle(e.data));
});
send({ type: "ready" });
