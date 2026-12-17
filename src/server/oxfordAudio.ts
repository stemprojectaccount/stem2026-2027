// Official Oxford Learner's Dictionaries studio recordings (real British UK & American US voice actors)
// for single English words. Proxied & cached on the server to avoid browser CORS issues.

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
};

interface OxfordEntry {
  us?: string;
  uk?: string;
  at: number;
}

const urlCache = new Map<string, OxfordEntry>();
const audioCache = new Map<string, Buffer>();
const MAX_CACHE = 400;

function setBounded<V>(map: Map<string, V>, key: string, val: V) {
  map.delete(key);
  map.set(key, val);
  while (map.size > MAX_CACHE) {
    const first = map.keys().next().value;
    if (first !== undefined) map.delete(first);
  }
}

/** True when `text` is a single English dictionary headword (e.g. "school", "pronunciation", "well-known"). */
export function isSingleEnglishWord(text: string): boolean {
  const clean = text.trim();
  return clean.length >= 1 && clean.length <= 36 && /^[A-Za-z]+(?:[-'][A-Za-z]+)?$/.test(clean);
}

async function resolveOxfordUrls(word: string, fetchImpl: typeof fetch = fetch): Promise<OxfordEntry> {
  const key = word.toLowerCase();
  const cached = urlCache.get(key);
  if (cached && Date.now() - cached.at < 7 * 24 * 60 * 60 * 1000) return cached;

  const entry: OxfordEntry = { at: Date.now() };
  try {
    const resp = await fetchImpl(
      `https://www.oxfordlearnersdictionaries.com/search/english/?q=${encodeURIComponent(key)}`,
      { headers: HEADERS, redirect: "follow", signal: AbortSignal.timeout(4500) },
    );
    if (resp.ok) {
      const html = await resp.text();
      const ukMatch = html.match(/https:\/\/www\.oxfordlearnersdictionaries\.com\/media\/english\/uk_pron\/[^"'\s]+\.mp3/);
      const usMatch = html.match(/https:\/\/www\.oxfordlearnersdictionaries\.com\/media\/english\/us_pron\/[^"'\s]+\.mp3/);
      if (ukMatch) entry.uk = ukMatch[0];
      if (usMatch) entry.us = usMatch[0];
    }
  } catch {
    // Oxford unreachable or timed out; caller falls back to Google/Neural TTS
  }

  setBounded(urlCache, key, entry);
  return entry;
}

/**
 * Fetches an official Oxford studio MP3 recording for a single English word in US or UK accent.
 * Returns null if not a single English word or if Oxford has no recording / times out.
 */
export async function fetchOxfordPronunciation(
  text: string,
  accent: "en-US" | "en-GB" = "en-US",
  fetchImpl: typeof fetch = fetch,
): Promise<Buffer | null> {
  if (!isSingleEnglishWord(text)) return null;
  const word = text.trim().toLowerCase();
  const cacheKey = `${accent}|${word}`;
  const hit = audioCache.get(cacheKey);
  if (hit) return hit;

  const urls = await resolveOxfordUrls(word, fetchImpl);
  const mp3Url = accent === "en-GB" ? urls.uk || urls.us : urls.us || urls.uk;
  if (!mp3Url) return null;

  try {
    const resp = await fetchImpl(mp3Url, {
      headers: { "User-Agent": HEADERS["User-Agent"], Referer: "https://www.oxfordlearnersdictionaries.com/" },
      signal: AbortSignal.timeout(4500),
    });
    if (!resp.ok) return null;
    const buf = Buffer.from(await resp.arrayBuffer());
    if (buf.length < 400) return null;
    setBounded(audioCache, cacheKey, buf);
    return buf;
  } catch {
    return null;
  }
}
