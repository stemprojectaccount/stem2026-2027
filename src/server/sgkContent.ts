import type { Express } from "express";
import fs from "fs";
import path from "path";

/**
 * Textbook lessons for the web copy (AI Studio), which does not carry public/sgk: read them from the public
 * GitHub repo, so lessons pushed there reach students without publishing the app again.
 * Desktop, Android and local runs have the files and are served from disk.
 */
const REPO_SGK = "https://raw.githubusercontent.com/stemprojectaccount/stem2026-2027/main/public/sgk";
const FRESH_MS = 10 * 60 * 1000;

const cache = new Map<string, { body: string; at: number }>();
const loading = new Map<string, Promise<string>>();

async function download(name: string): Promise<string> {
  const r = await fetch(`${REPO_SGK}/${name}`, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  const body = await r.text();
  JSON.parse(body); // never cache a half-written or error page
  cache.set(name, { body, at: Date.now() });
  return body;
}

/** One download per file at a time, however many students ask for it. */
function refresh(name: string): Promise<string> {
  let p = loading.get(name);
  if (!p) {
    p = download(name).finally(() => loading.delete(name));
    loading.set(name, p);
  }
  return p;
}

const AUDIO_MIME: Record<string, string> = {
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
};

const audioCache = new Map<string, { buf: Buffer; mime: string; at: number }>();
const audioLoading = new Map<string, Promise<{ buf: Buffer; mime: string }>>();

async function downloadAudio(relPath: string, mime: string): Promise<{ buf: Buffer; mime: string }> {
  const r = await fetch(`${REPO_SGK}/${relPath}`, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw Object.assign(new Error(`${relPath}: ${r.status}`), { status: r.status });
  const arr = await r.arrayBuffer();
  const buf = Buffer.from(arr);
  if (buf.length < 128) throw Object.assign(new Error(`${relPath}: empty audio`), { status: 404 });
  const entry = { buf, mime, at: Date.now() };
  audioCache.set(relPath, entry);
  return entry;
}

function refreshAudio(relPath: string, mime: string): Promise<{ buf: Buffer; mime: string }> {
  let p = audioLoading.get(relPath);
  if (!p) {
    p = downloadAudio(relPath, mime).finally(() => audioLoading.delete(relPath));
    audioLoading.set(relPath, p);
  }
  return p;
}

export function registerSgkContentRoutes(app: Express, localDirs: string[]) {
  // Audio files for English listening lessons (e.g. /sgk/audio/anh6-u1-1.mp3 or /sgk/anh6-u1.mp3)
  app.get(/^\/sgk\/([a-z0-9/_-]+\.(?:mp3|wav|ogg|m4a))$/i, async (req, res, next) => {
    const relPath = String(req.params[0] || "").replace(/^\/+/, "");
    if (!relPath || relPath.includes("..")) return res.status(400).end();
    const ext = path.extname(relPath).toLowerCase();
    const mime = AUDIO_MIME[ext];
    if (!mime) return next();

    // Serve from local disk if bundled (desktop / Android / local dev)
    const localFile = localDirs
      .map((dir) => path.join(dir, "sgk", relPath))
      .find((filePath) => fs.existsSync(filePath));
    if (localFile) {
      return res.sendFile(path.resolve(localFile));
    }

    const saved = audioCache.get(relPath);
    try {
      const entry = saved && Date.now() - saved.at < FRESH_MS ? saved : await refreshAudio(relPath, mime);
      const total = entry.buf.length;
      const range = req.headers.range;
      res.set("Accept-Ranges", "bytes");
      res.set("Cache-Control", "public, max-age=3600");
      if (range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (m) {
          const start = m[1] ? Math.min(total - 1, Number(m[1])) : 0;
          const end = m[2] ? Math.min(total - 1, Number(m[2])) : total - 1;
          if (start <= end) {
            res.status(206);
            res.set("Content-Range", `bytes ${start}-${end}/${total}`);
            res.set("Content-Length", String(end - start + 1));
            res.type(entry.mime);
            return res.send(entry.buf.subarray(start, end + 1));
          }
        }
      }
      res.set("Content-Length", String(total));
      return res.type(entry.mime).send(entry.buf);
    } catch (err: any) {
      if (saved) {
        res.set("Accept-Ranges", "bytes");
        res.set("Content-Length", String(saved.buf.length));
        return res.type(saved.mime).send(saved.buf);
      }
      const status = err?.status === 404 ? 404 : 502;
      return res.status(status).json({ error: "Không tìm thấy tệp âm thanh bài nghe." });
    }
  });

  app.get("/sgk/:name", async (req, res, next) => {
    const name = req.params.name;
    if (!/^[a-z0-9-]+\.json$/.test(name)) return next();
    if (localDirs.some((dir) => fs.existsSync(path.join(dir, "sgk", name)))) return next();
    const saved = cache.get(name);
    try {
      const body = saved && Date.now() - saved.at < FRESH_MS ? saved.body : await refresh(name);
      res.set("Cache-Control", "public, max-age=600").type("application/json").send(body);
    } catch (err) {
      // GitHub unreachable: an older copy is better than no lesson
      if (saved) return res.set("Cache-Control", "no-cache").type("application/json").send(saved.body);
      console.error("GET /sgk:", err instanceof Error ? err.message : err);
      res.status(502).json({ error: "Chưa tải được bài học. Bạn thử lại sau ít phút." });
    }
  });
}
