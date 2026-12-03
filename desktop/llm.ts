// Main-process side of the native on-device AI (worker: desktop/llmWorker.ts). The page calls
// window.smartstudyLLM (preload.ts); each call gets a request id and the worker's answer is relayed back.
//   llm:status(rid, url) -> boolean     llm:download(rid, url) -> true, with "llm:progress" {rid, progress}
//   llm:chat(rid, req)   -> full text, with "llm:chunk" {rid, chunk}     llm:abort(rid)
import { app, ipcMain, utilityProcess, type UtilityProcess, type WebContents } from "electron";
import path from "path";

type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void; sender: WebContents };

let worker: UtilityProcess | null = null;
let extraEnv: Record<string, string> = {};
let readyP: Promise<void> | null = null;
const pending = new Map<number, Pending>();
const sentTo = new Map<number, unknown>(); // rid -> last message, re-sent after a GPU restart


function spawn(): Promise<void> {
  return (readyP ??= new Promise<void>((ready) => {
    const w = utilityProcess.fork(path.join(__dirname, "llmWorker.js"), [], {
      serviceName: "SmartStudy AI",
      env: { ...process.env, SS_MODELS_DIR: path.join(app.getPath("userData"), "models"), SS_BUNDLED_MODELS: path.join(process.resourcesPath, "models"), ...extraEnv },
      stdio: "inherit",
    });
    worker = w;
    w.on("message", (m: any) => {
      if (m.type === "ready") return ready();
      if (m.type === "log") return console.log("[llm]", m.text);
      if (m.type === "restart") {
        // the worker found a discrete GPU: restart it so Vulkan only sees that one (12x faster here)
        extraEnv = m.env;
        readyP = null;
        worker = null;
        w.removeAllListeners("exit");
        w.kill();
        void spawn().then(() => sentTo.forEach((msg) => worker?.postMessage(msg)));
        return;
      }
      const p = pending.get(m.rid);
      if (!p) return;
      if ("progress" in m) return void (p.sender.isDestroyed() || p.sender.send("llm:progress", m));
      if ("chunk" in m) return void (p.sender.isDestroyed() || p.sender.send("llm:chunk", m));
      pending.delete(m.rid);
      sentTo.delete(m.rid);
      m.ok ? p.resolve(m.value) : p.reject(new Error(m.error));
    });
    w.on("exit", () => {
      if (worker !== w) return;
      worker = null;
      readyP = null;
      pending.forEach((p) => p.reject(new Error("AI trong máy đã dừng, hãy thử lại.")));
      pending.clear();
      sentTo.clear();
    });
  }));
}

async function request(sender: WebContents, msg: Record<string, unknown>, rid: number) {
  await spawn();
  const full = { ...msg, rid };
  return new Promise((resolve, reject) => {
    pending.set(rid, { resolve, reject, sender });
    sentTo.set(rid, full);
    worker!.postMessage(full);
  });
}

export function setupLocalLLM() {
  ipcMain.handle("llm:status", (e, rid: number, url: string) => request(e.sender, { type: "status", url }, rid));
  ipcMain.handle("llm:warm", (e, rid: number, url: string) => request(e.sender, { type: "warm", url }, rid));
  ipcMain.handle("llm:download", (e, rid: number, url: string) => request(e.sender, { type: "download", url }, rid));
  ipcMain.handle("llm:chat", (e, rid: number, req: Record<string, unknown>) => request(e.sender, { ...req, type: "chat" }, rid));
  ipcMain.on("llm:abort", (_e, rid: number) => worker?.postMessage({ type: "abort", rid }));
  app.on("before-quit", () => worker?.kill());
}
