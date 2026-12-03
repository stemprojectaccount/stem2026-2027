// Exposes the window buttons, the study lock and the local study folder to the web UI
// (window.smartstudyDesktop). Nothing else.
import { contextBridge, ipcRenderer, type IpcRendererEvent } from "electron";

const on = (channel: string, cb: (...args: any[]) => void) => {
  const listener = (_e: IpcRendererEvent, ...args: any[]) => cb(...args);
  ipcRenderer.on(channel, listener);
  return () => {
    ipcRenderer.removeListener(channel, listener);
  };
};

contextBridge.exposeInMainWorld("smartstudyDesktop", {
  windowControls: {
    minimize: () => ipcRenderer.send("window:control", "minimize"),
    toggleMaximize: () => ipcRenderer.send("window:control", "toggle-maximize"),
    close: () => ipcRenderer.send("window:control", "close"),
    isMaximized: () => ipcRenderer.invoke("window:is-maximized"),
    onMaximizedChange: (cb: (maximized: boolean) => void) => on("window:maximized", cb),
  },
  studyLock: {
    getState: () => ipcRenderer.invoke("study-lock:get-state"),
    saveSettings: (settings: unknown) => ipcRenderer.invoke("study-lock:save-settings", settings),
    verifyPin: (pin: string) => ipcRenderer.invoke("study-lock:verify-pin", pin),
    startBreakNow: () => ipcRenderer.invoke("study-lock:start-break-now"),
    finishBreak: () => ipcRenderer.invoke("study-lock:finish-break"),
    emergencyUnlock: (pin: string) => ipcRenderer.invoke("study-lock:emergency-unlock", pin),
    confirmQuit: (pin: string) => ipcRenderer.invoke("study-lock:confirm-quit", pin),
    getReport: () => ipcRenderer.invoke("study-lock:get-report"),
    applyRemote: (patch: unknown) => ipcRenderer.invoke("study-lock:apply-remote", patch),
    dismissGameBlock: () => ipcRenderer.invoke("study-lock:dismiss-game-block"),
    onBreak: (cb: (info: { reason: string; kind?: string }) => void) => on("study-lock:break", cb),
    onQuitRequest: (cb: () => void) => on("study-lock:quit-request", cb),
  },
  // Study content saved as plain files in Documents\SmartStudy (desktop/localData.ts)
  localData: {
    getInfo: () => ipcRenderer.invoke("local-data:get-info"),
    writeFile: (folder: string, name: string, content: string) => ipcRenderer.invoke("local-data:write-file", folder, name, content),
    readFile: (folder: string, name: string) => ipcRenderer.invoke("local-data:read-file", folder, name),
    listFiles: (folder: string) => ipcRenderer.invoke("local-data:list-files", folder),
    deleteFile: (folder: string, name: string) => ipcRenderer.invoke("local-data:delete-file", folder, name),
    openFolder: (folder?: string) => ipcRenderer.invoke("local-data:open-folder", folder),
    chooseRoot: () => ipcRenderer.invoke("local-data:choose-root"),
  },
});

// Native on-device AI (desktop/llm.ts): llama.cpp on the GPU, much faster than WebAssembly in the page
const rid = () => Math.floor(Math.random() * 2 ** 31);
const streamed = <T>(channel: string, id: number, cb: (v: any) => void, run: () => Promise<T>) => {
  const off = on(channel, (m: { rid: number }) => m.rid === id && cb(m));
  return run().finally(off);
};
contextBridge.exposeInMainWorld("smartstudyLLM", {
  isDownloaded: (url: string) => ipcRenderer.invoke("llm:status", rid(), url) as Promise<boolean>,
  warm: (url: string) => ipcRenderer.invoke("llm:warm", rid(), url),
  download: (url: string, onProgress: (pct: number) => void) => {
    const id = rid();
    return streamed("llm:progress", id, (m) => onProgress(m.progress), () => ipcRenderer.invoke("llm:download", id, url));
  },
  // returns { done, abort } because an AbortSignal cannot cross the context bridge
  chat: (req: Record<string, unknown>, onChunk: (text: string) => void) => {
    const id = rid();
    const done = streamed("llm:chunk", id, (m) => onChunk(m.chunk), () => ipcRenderer.invoke("llm:chat", id, req)) as Promise<string>;
    return { done, abort: () => ipcRenderer.send("llm:abort", id) };
  },
});
