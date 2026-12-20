// Offline Vietnamese speech recognition (Vosk, Kaldi compiled to WebAssembly). Works in the browser, the
// desktop app and Android alike, with no network: the Web Speech API needs Google's servers and is missing
// in Electron and the Android WebView. Model: vosk-model-small-vn-0.4 (public/models/vosk-vn.tar.gz, 32 MB).
import type { Model } from "vosk-browser";
import voskScriptUrl from "vosk-browser/dist/vosk.js?url";
import { isSpeech, nextFloor } from "./gate";

type VoskGlobal = {
  createModel: (modelUrl: string, logLevel?: number) => Promise<Model>;
};

let voskRuntimeP: Promise<VoskGlobal> | null = null;

function loadVoskRuntime(): Promise<VoskGlobal> {
  const existing = (globalThis as { Vosk?: VoskGlobal }).Vosk;
  if (existing && typeof existing.createModel === "function") {
    return Promise.resolve(existing);
  }
  if (typeof document === "undefined") {
    return Promise.reject(new Error("Vosk speech runtime requires a browser environment."));
  }
  return (voskRuntimeP ??= new Promise<VoskGlobal>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = voskScriptUrl;
    script.async = true;
    script.onload = () => {
      const loaded = (globalThis as { Vosk?: VoskGlobal }).Vosk;
      if (loaded && typeof loaded.createModel === "function") {
        resolve(loaded);
      } else {
        voskRuntimeP = null;
        reject(new Error("Failed to initialize Vosk speech runtime."));
      }
    };
    script.onerror = () => {
      voskRuntimeP = null;
      script.remove();
      reject(new Error("Failed to load Vosk speech script."));
    };
    document.head.appendChild(script);
  }));
}

const MODEL_URL = `${import.meta.env.BASE_URL}models/vosk-vn.tar.gz`;
// The web build (AI Studio) leaves the 32 MB model out to stay under its size limit and fetches this copy
// instead (scripts/export-web-source.cjs). The apps ship the model, so they never need the network.
const REMOTE_MODEL_URL = "https://raw.githubusercontent.com/stemprojectaccount/stem2026-2027/assets/vosk-vn.tar.gz";
let modelP: Promise<Model> | null = null;

// A missing file comes back as the SPA's index.html (200, text/html), so check the type too
const modelUrl = async () => {
  const local = new URL(MODEL_URL, location.href).href;
  try {
    const r = await fetch(local, { method: "HEAD" });
    if (r.ok && !(r.headers.get("content-type") || "").includes("text/html")) return local;
  } catch {
    // offline and no local copy: the remote one fails too, with a clear error from createModel
  }
  return REMOTE_MODEL_URL;
};

export const loadSpeechModel = () =>
  (modelP ??= Promise.all([loadVoskRuntime(), modelUrl()])
    .then(([vosk, url]) => vosk.createModel(url))
    .catch((e) => {
      modelP = null;
      throw e;
    }));

/** Recognises an already decoded clip (tests and self-checks). */
export async function recogniseBuffer(buf: AudioBuffer): Promise<string> {
  const model = await loadSpeechModel();
  const rec = new model.KaldiRecognizer(buf.sampleRate);
  const parts: string[] = [];
  // the worker answers asynchronously; the final result is the last "result" event
  const done = new Promise<void>((resolve) => {
    let quiet: ReturnType<typeof setTimeout>;
    rec.on("result", (m: any) => {
      if (m.result?.text) parts.push(m.result.text);
      clearTimeout(quiet);
      quiet = setTimeout(resolve, 400);
    });
    setTimeout(resolve, 15000);
  });
  rec.acceptWaveform(buf);
  rec.retrieveFinalResult();
  await done;
  rec.remove();
  return parts.join(" ").trim();
}

const WORKLET = `class P extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(4096); this.n = 0; }
  process(inputs) {
    const c = inputs[0] && inputs[0][0];
    if (c) for (let i = 0; i < c.length; i++) {
      this.b[this.n++] = c[i];
      if (this.n === 4096) { this.port.postMessage(this.b, [this.b.buffer]); this.b = new Float32Array(4096); this.n = 0; }
    }
    return true;
  }
}
registerProcessor("ss-mic", P);`;

export type Listener ={ stop(): void; mute(on: boolean): void; setVocabulary(words: string[]): void };

/** Listens to the microphone until stop(). Two recognisers hear the same audio: a free one (any sentence, for
 *  study questions) and one limited to a grammar (the wake call, commands and the words on screen), which
 *  is far more reliable for those. Each finished phrase goes to onText(free, grammar); either may be "".
 *  mute(true) drops audio, so the app does not hear its own voice while it answers. */
export async function listen(
  /** `audio` = the phrase as a 16-bit WAV, for a better recogniser on a server (VoiceStudio) to re-read. */
  onText: (free: string, grammar: string, audio: Blob) => void,
  onPartial?: (text: string) => void,
  /** Loudness of each ~0.25 s of mic audio (RMS, 0..1): lets the UI tell "the mic hears nothing" apart. */
  onLevel?: (rms: number) => void,
  grammar: string[] = [],
): Promise<Listener> {
  const model = await loadSpeechModel();
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
  });
  // the model is trained on 16 kHz: let the browser resample the mic (better than Vosk resampling 48 kHz)
  const ctx = (() => { try { return new AudioContext({ sampleRate: 16000 }); } catch { return new AudioContext(); } })();
  // browsers keep audio suspended until the first tap or key press (the desktop app and Android do not)
  let removeWakeListeners = () => {};
  if (ctx.state === "suspended") {
    const wake = () => void ctx.resume().then(() => ctx.state === "running" && removeWakeListeners());
    removeWakeListeners = () => ["pointerdown", "keydown"].forEach((t) => removeEventListener(t, wake, true));
    ["pointerdown", "keydown"].forEach((t) => addEventListener(t, wake, true));
    void ctx.resume();
  }

  // The two recognisers close a phrase at different moments (measured: often more than a second apart) and
  // one may cut it in two: join each side's pieces, and send the pair 0.3 s after both have answered, or
  // 2 s after the last piece if one side heard nothing.
  let pending: { free?: string; gram?: string } = {};
  let flushTimer: ReturnType<typeof setTimeout> | undefined;
  // Vosk turns any sound into words: a fan, or a voice from the next room, came out as "anh" and was
  // answered. Only phrases with a chunk clearly above the room's noise floor (a voice near the mic) count.
  // shortcut: fixed ratio/level, not measured on many mics; tune SPEECH_RATIO/SPEECH_MIN if quiet voices get dropped.
  let floor = 0;
  let loud = false;
  // audio since the last phrase, at most ~12 s
  let chunks: Float32Array[] = [];
  const flush = () => {
    clearTimeout(flushTimer);
    const { free = "", gram = "" } = pending;
    pending = {};
    const ok = loud;
    loud = false;
    const audio = toWav(chunks, ctx.sampleRate);
    chunks = [];
    if (ok && (free || gram)) onText(free, gram, audio);
  };
  const got = (key: "free" | "gram", text: string) => {
    if (!text) return;
    pending[key] = pending[key] ? `${pending[key]} ${text}` : text;
    clearTimeout(flushTimer);
    flushTimer = setTimeout(flush, pending.free !== undefined && pending.gram !== undefined ? 300 : 2000);
  };

  const rec = new model.KaldiRecognizer(ctx.sampleRate);
  rec.on("result", (m: any) => got("free", m.result?.text ?? ""));
  const makeGram = (words: string[]) => {
    const r = new model.KaldiRecognizer(ctx.sampleRate, JSON.stringify(words));
    r.on("result", (m: any) => got("gram", m.result?.text ?? ""));
    return r;
  };
  let gram = grammar.length ? makeGram(grammar) : null;

  // Vosk only closes a phrase after it hears noise-floor silence, which a quiet room or a muted mic may
  // never give; a partial that stays the same for ~1 s of audio is closed by hand. Counted in
  // audio chunks, not clock time, so a busy recogniser that lags behind never cuts a phrase in half.
  let last = "";
  let same = 0;
  rec.on("partialresult", (m: any) => {
    const p = m.result?.partial ?? "";
    onPartial?.(loud ? p : "");
    if (p !== last) return void ((last = p), (same = 0));
    if (p && ++same >= Math.ceil(ctx.sampleRate / 4096)) {
      last = "";
      same = 0;
      rec.retrieveFinalResult();
      gram?.retrieveFinalResult();
    }
  });
  const src = ctx.createMediaStreamSource(stream);
  // The audio thread collects 4096-sample chunks; the old ScriptProcessorNode ran on the main thread and
  // dropped audio whenever the page was busy, which garbled words ("mở trò chơi" -> "mới cho chế").
  const workletUrl = URL.createObjectURL(new Blob([WORKLET], { type: "application/javascript" }));
  try {
    await ctx.audioWorklet.addModule(workletUrl);
  } finally {
    URL.revokeObjectURL(workletUrl);
  }
  const node = new AudioWorkletNode(ctx, "ss-mic");
  let muted = false;
  node.port.onmessage = (e: MessageEvent<Float32Array>) => {
    if (muted) return;
    chunks.push(e.data.slice());
    if (chunks.length * 4096 > ctx.sampleRate * 12) chunks.shift();
    // a copy for the second recogniser: the chunk may be handed over (detached) to the worker
    gram?.acceptWaveformFloat(e.data.slice(), ctx.sampleRate);
    let s = 0;
    for (let i = 0; i < e.data.length; i++) s += e.data[i] * e.data[i];
    rec.acceptWaveformFloat(e.data, ctx.sampleRate);
    const rms = Math.sqrt(s / e.data.length);
    if (isSpeech(rms, floor)) loud = true;
    floor = nextFloor(rms, floor);
    onLevel?.(rms);
  };
  const sink = ctx.createGain();
  sink.gain.value = 0; // keeps the node pulled by the graph without playing the mic back
  src.connect(node);
  node.connect(sink).connect(ctx.destination);
  return {
    mute: (on) => void (muted = on),
    setVocabulary: (words) => {
      // let the old recogniser hand in the phrase it is hearing before it goes
      const old = gram;
      old?.retrieveFinalResult();
      setTimeout(() => old?.remove(), 2500);
      gram = makeGram(words);
    },
    stop: () => {
      removeWakeListeners();
      clearTimeout(flushTimer);
      node.port.onmessage = null;
      node.disconnect();
      src.disconnect();
      stream.getTracks().forEach((t) => t.stop());
      rec.remove();
      gram?.remove();
      void ctx.close().catch(() => {});
    },
  };
}

/** Mono 16-bit PCM WAV from float chunks. */
function toWav(chunks: Float32Array[], rate: number): Blob {
  const n = chunks.reduce((s, c) => s + c.length, 0);
  const buf = new DataView(new ArrayBuffer(44 + n * 2));
  const str = (o: number, t: string) => [...t].forEach((ch, i) => buf.setUint8(o + i, ch.charCodeAt(0)));
  str(0, "RIFF");
  buf.setUint32(4, 36 + n * 2, true);
  str(8, "WAVEfmt ");
  buf.setUint32(16, 16, true);
  buf.setUint16(20, 1, true);
  buf.setUint16(22, 1, true);
  buf.setUint32(24, rate, true);
  buf.setUint32(28, rate * 2, true);
  buf.setUint16(32, 2, true);
  buf.setUint16(34, 16, true);
  str(36, "data");
  buf.setUint32(40, n * 2, true);
  let o = 44;
  for (const c of chunks) for (let i = 0; i < c.length; i++, o += 2) buf.setInt16(o, Math.max(-1, Math.min(1, c[i])) * 0x7fff, true);
  return new Blob([buf.buffer], { type: "audio/wav" });
}
