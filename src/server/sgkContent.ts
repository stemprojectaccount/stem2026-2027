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

export function registerSgkContentRoutes(app: Express, localDirs: string[]) {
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
