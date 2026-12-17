// Google Text-to-Speech synthesizer for Vietnamese, English (US/UK), and mixed Vi+En text.
// Uses Google Translate TTS (uniform 24 kHz 64 kbps mono MP3 across vi / en-US / en-GB so
// bilingual segments concatenate seamlessly with zero sample-rate mismatch).

export type GoogleTtsLang = "vi" | "en-US" | "en-GB";

const GOOGLE_TTS_ENDPOINTS = [
  (lang: GoogleTtsLang, text: string, speed: string) =>
    `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(lang)}&ttsspeed=${speed}&q=${encodeURIComponent(text)}`,
  (lang: GoogleTtsLang, text: string, speed: string) =>
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(lang)}&ttsspeed=${speed}&q=${encodeURIComponent(text)}`,
  (lang: GoogleTtsLang, text: string, speed: string) =>
    `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(lang)}&ttsspeed=${speed}&q=${encodeURIComponent(text)}`,
];

const REQUEST_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Referer: "https://translate.google.com/",
};

// ---------- Vietnamese vs English language segmentation ----------

// Vietnamese letters with diacritics (tone marks or modified vowels / đ).
const VI_DIACRITIC_RE = /[ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/;

// In standard Vietnamese orthography (Chữ Quốc ngữ), an unmarked syllable (thanh ngang):
//  - CANNOT end in -p, -t, -c, -ch (checked syllables always carry sắc or nặng tone)
//  - CANNOT contain f, j, w, z or consonant clusters (bl, br, cl, cr, fl, fr, sh, st, ...)
//  - CANNOT have -ing (Vietnamese uses -inh)
//  - CANNOT take a final consonant after glide diphthongs (ai, ao, au, ay, eo, eu, ia, iu, oi, ua, ui, uy)
//  - CANNOT use c before e/i/y (except ch), k before a/o/u (except kh), gh/ngh before a/o/u
const VI_OPEN_SYLLABLE =
  /^(?:ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnprstvx])?(?:oai|oay|uay|uoi|uya|uye|uyu|ieu|yeu|uou|ai|ao|au|ay|eo|eu|ia|iu|oa|oe|oi|ua|ue|ui|uo|uy|ya|ye|[aeiouy])$/;

const VI_NASAL_SYLLABLE =
  /^(?:ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnprstvx])?(?:(?:oa|a)(?:m|n|ng|nh)|(?:e)(?:m|n|ng|nh)|(?:i)(?:m|n|nh)|(?:o|u)(?:m|n|ng)|(?:oe)(?:n)|(?:oo)(?:ng)|(?:uy)(?:nh))$/;

function isValidUnmarkedViSyllable(lower: string): boolean {
  if (!VI_OPEN_SYLLABLE.test(lower) && !VI_NASAL_SYLLABLE.test(lower)) return false;
  // c before e/i/y (not ch) is invalid in Vietnamese
  if (/^c[eiy]/.test(lower)) return false;
  // k before a/o/u (not kh) is invalid in Vietnamese
  if (/^k[aou]/.test(lower)) return false;
  // gh / ngh only occur before e/i
  if (/^n?gh[^ei]/.test(lower)) return false;
  // q must be followed by u + vowel
  if (/^q(?!u[aeiouy])/.test(lower)) return false;
  // 'guy', 'buy', 'try', 'dry', 'cry', 'fly', 'sky', 'why' etc.
  if (/^(?:buy|guy|try|dry|cry)$/.test(lower)) return false;
  return true;
}

// Common Vietnamese acronyms that should remain Vietnamese when surrounded by Vietnamese text.
const VI_ACRONYMS = new Set([
  "VN", "TP", "HCM", "SGK", "THCS", "THPT", "GDCD", "UBND", "HTX", "CLB", "CNXH", "NXB", "BGD",
]);

// Unmarked English acronyms that should be read in English.
const EN_ACRONYMS = new Set([
  "AI", "IT", "TV", "ID", "OK", "PC", "UK", "US", "USA", "CEO", "URL", "PDF", "MP3", "HTML",
  "CSS", "API", "VIP", "FAQ", "WIFI", "GPS", "USB", "CPU", "GPU", "RAM", "ROM", "APP", "LED",
  "DIY", "BBC", "CNN", "WHO", "UNESCO", "NASA", "IELTS", "TOEIC", "TOEFL",
]);

// High-frequency short English words that happen to look like valid unmarked Vietnamese syllables.
// Used only to detect ASCII-only English clauses or quoted English terms inside Vietnamese text.
const EN_SHORT_OVERLAP = new Set([
  "a", "an", "am", "in", "on", "to", "do", "no", "so", "go", "be", "me", "he", "hi", "my", "by",
  "the", "them", "then", "than", "man", "men", "can", "pen", "ten", "run", "sun", "son", "mom",
  "day", "say", "may", "pay", "him", "sum", "song", "long", "pan", "van", "ran", "hen", "ban",
  "tan", "pin", "sin", "tin", "ham", "hum", "bun", "gun", "gum",
]);

// Subset that strongly signals an English clause/quoted term (excludes words common as plain Vietnamese like "an", "in", "con", "may", "say", "son", "lan", "minh").
const STRONG_EN_SHORT = new Set([
  "the", "them", "then", "than", "he", "him", "my", "by", "hi", "go", "do", "be", "am", "to",
  "run", "sun", "pen", "ten", "men", "man", "can", "mom", "pay", "day", "song", "gun", "gum",
  "bun", "hen",
]);

const WORD_RE = /[A-Za-zÀ-ỹĐđ]+(?:['’][A-Za-z]+)?/g;

function wordLang(w: string): "en" | "vi" | "both" {
  if (VI_DIACRITIC_RE.test(w)) return "vi";
  if (VI_ACRONYMS.has(w)) return "vi";
  if (EN_ACRONYMS.has(w)) return "en";
  // Contractions like don't / it's / I'm / won't are always English
  if (/['’][A-Za-z]+$/.test(w)) return "en";
  // Single ASCII letters (A, B, C, x, y, n) stay neutral ("both") so math/MCQ choices stay Vietnamese
  // while "I" or "a" next to English words joins the English run.
  if (w.length === 1) return "both";
  const lower = w.toLowerCase();
  return isValidUnmarkedViSyllable(lower) ? "both" : "en";
}

// Strip IPA phonetic slashes/brackets containing IPA symbols (e.g. /skuːl/, /ˈstjuːdənt/)
// so TTS reads the actual word cleanly instead of spelling phonetic characters.
const IPA_BRACKET_RE = /\s*(?:\/[^/\n]{1,40}\/|\[[^\]\n]{1,40}\])/g;
const IPA_CHAR_RE = /[əɪʊɔɑæʌɜθðʃʒŋˈˌːɡɒɛ]/;

export function stripIpaPhonetics(text: string): string {
  return text
    .replace(IPA_BRACKET_RE, (m) => (IPA_CHAR_RE.test(m) ? " " : m))
    .replace(/\s+/g, " ")
    .trim();
}

export interface SplitLanguageOptions {
  /** Promote quoted short English words (e.g. 'the', 'sun', 'run') to English inside Vietnamese text. */
  preferEnglishShortWords?: boolean;
}

/**
 * Splits text into runs tagged `"vi"` or `"en"`.
 * - Preserves accented Vietnamese text as `"vi"`.
 * - Detects English words and phrases accurately (including checked-syllable English words like
 *   "cat", "hat", "not", "sit", "top", "book", "sing", "rain", "room", contractions with curly
 *   apostrophes like "don’t", and ASCII-only English sentences like "A man can run in the sun.").
 * - Keeps math variables & MCQ letters ("Đáp án A", "tìm x biết x + 5 = 10") in `"vi"`.
 */
export function splitByLanguage(
  rawText: string,
  opts: SplitLanguageOptions = {},
): { lang: "vi" | "en"; text: string }[] {
  const text = stripIpaPhonetics(rawText);
  if (!text) return [];

  const words = [...text.matchAll(WORD_RE)].map((m) => ({
    raw: m[0],
    lower: m[0].toLowerCase(),
    start: m.index!,
    end: m.index! + m[0].length,
    lang: wordLang(m[0]),
  }));

  if (!words.length) {
    return /[0-9]/.test(text) ? [{ lang: "vi", text }] : [];
  }

  const hasAnyViDiacritic = words.some((w) => w.lang === "vi");

  // Group consecutive words that are not Vietnamese-only; each group becomes English if:
  //  1) it contains at least one sure-English word, OR
  //  2) it is a quoted/parenthesized short English word (e.g. Từ "the", Động từ 'run'), OR
  //  3) the entire input has zero Vietnamese diacritics and this group looks like an English clause.
  const runs: { lang: "vi" | "en"; start: number; end: number }[] = [];
  let i = 0;
  while (i < words.length) {
    if (words[i].lang === "vi") {
      i++;
      continue;
    }
    let j = i;
    while (
      j + 1 < words.length &&
      words[j + 1].lang !== "vi" &&
      !/[.!?…:;“”"()\n]/.test(text.slice(words[j].end, words[j + 1].start))
    ) {
      j++;
    }
    const group = words.slice(i, j + 1);
    let isEn = group.some((w) => w.lang === "en");

    // Quoted or parenthesized English word(s) inside Vietnamese text (e.g. Từ "the" / Động từ 'run')
    if (!isEn) {
      const before = text.slice(Math.max(0, group[0].start - 2), group[0].start);
      const after = text.slice(group[group.length - 1].end, group[group.length - 1].end + 2);
      const isQuoted = /["'“‘(\[]\s*$/.test(before) && /^\s*["'”’)\]]/.test(after);
      if (isQuoted && group.every((w) => EN_SHORT_OVERLAP.has(w.lower)) && group.some((w) => STRONG_EN_SHORT.has(w.lower))) {
        isEn = true;
      }
    }

    // ASCII-only sentence/clause (no Vietnamese diacritics anywhere in the input)
    if (!isEn && !hasAnyViDiacritic && group.length >= 2) {
      const enOverlapCount = group.filter((w) => EN_SHORT_OVERLAP.has(w.lower)).length;
      const strongCount = group.filter((w) => STRONG_EN_SHORT.has(w.lower)).length;
      if (strongCount >= 1 && enOverlapCount >= Math.ceil(group.length * 0.7)) {
        isEn = true;
      }
    }

    // In explicit English-lesson mixed mode, single strong English function words (e.g. "the", "he", "my")
    // surrounded by punctuation/colons (e.g. "mạo từ the:", "đại từ he") are also read in English.
    if (!isEn && opts.preferEnglishShortWords && group.length >= 2) {
      const strongCount = group.filter((w) => STRONG_EN_SHORT.has(w.lower)).length;
      const allEnOverlap = group.every((w) => EN_SHORT_OVERLAP.has(w.lower));
      if (allEnOverlap && strongCount >= 2) {
        isEn = true;
      }
    }

    if (isEn) {
      runs.push({ lang: "en", start: group[0].start, end: group[group.length - 1].end });
    }
    i = j + 1;
  }

  const out: { lang: "vi" | "en"; text: string }[] = [];
  let pos = 0;
  for (const r of runs) {
    let end = r.end;
    while (end < text.length && /[.,!?;:'’”")\]]/.test(text[end])) end++;
    if (r.start > pos) out.push({ lang: "vi", text: text.slice(pos, r.start) });
    out.push({ lang: "en", text: text.slice(r.start, end) });
    pos = end;
  }
  if (pos < text.length) out.push({ lang: "vi", text: text.slice(pos) });

  // Merge adjacent runs of the same language and drop punctuation-only fragments
  const cleaned = out
    .map((p) => ({ ...p, text: p.text.trim() }))
    .filter((p) => /[A-Za-zÀ-ỹĐđ0-9]/.test(p.text));

  const merged: { lang: "vi" | "en"; text: string }[] = [];
  for (const p of cleaned) {
    const prev = merged[merged.length - 1];
    if (prev && prev.lang === p.lang) {
      prev.text = `${prev.text} ${p.text}`;
    } else {
      merged.push({ ...p });
    }
  }
  return merged;
}

// ---------- Chunking for Google TTS (<= 175 chars per request) ----------

export function chunkForGoogleTts(raw: string, maxLen = 175): string[] {
  const cleaned = raw.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const clauses = cleaned.split(/(?<=[.!?;:…])\s+|(?<=,)\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const part of clauses) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if ((current ? `${current} ${trimmed}` : trimmed).length <= maxLen) {
      current = current ? `${current} ${trimmed}` : trimmed;
      continue;
    }
    if (current) {
      chunks.push(current);
      current = "";
    }
    if (trimmed.length <= maxLen) {
      current = trimmed;
    } else {
      const words = trimmed.split(/\s+/);
      let sub = "";
      for (const w of words) {
        if (!w) continue;
        if (w.length > maxLen) {
          if (sub) {
            chunks.push(sub);
            sub = "";
          }
          for (let k = 0; k < w.length; k += maxLen) {
            chunks.push(w.slice(k, k + maxLen));
          }
          continue;
        }
        const next = sub ? `${sub} ${w}` : w;
        if (next.length <= maxLen) {
          sub = next;
        } else {
          if (sub) chunks.push(sub);
          sub = w;
        }
      }
      current = sub;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

// ---------- Google TTS HTTP synthesis ----------

export async function googleTtsChunk(
  text: string,
  lang: GoogleTtsLang,
  slow = false,
  fetchImpl: typeof fetch = fetch,
): Promise<Buffer> {
  const clean = text.trim();
  if (!clean) throw new Error("Google TTS: empty text");
  const speed = slow ? "0.3" : "1";
  let lastErr: unknown = null;

  for (const buildUrl of GOOGLE_TTS_ENDPOINTS) {
    const url = buildUrl(lang, clean, speed);
    try {
      const resp = await fetchImpl(url, {
        headers: REQUEST_HEADERS,
        signal: AbortSignal.timeout(10_000),
      });
      if (!resp.ok) {
        lastErr = new Error(`Google TTS HTTP ${resp.status}`);
        continue;
      }
      const buf = Buffer.from(await resp.arrayBuffer());
      if (buf.length < 100) {
        lastErr = new Error("Google TTS: empty audio payload");
        continue;
      }
      return buf;
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error("Google TTS failed");
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;
  const worker = async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await fn(items[idx], idx);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/** Synthesize text in a single Google TTS language ("vi", "en-US", or "en-GB"). */
export async function googleSpeak(
  text: string,
  lang: GoogleTtsLang = "vi",
  slow = false,
  fetchImpl: typeof fetch = fetch,
): Promise<Buffer> {
  const cleaned = stripIpaPhonetics(text);
  const chunks = chunkForGoogleTts(cleaned, 175);
  if (!chunks.length) throw new Error("Google TTS: no speakable text");
  const buffers = await mapWithConcurrency(chunks, 4, (chunk) =>
    googleTtsChunk(chunk, lang, slow, fetchImpl),
  );
  return Buffer.concat(buffers);
}

export interface GoogleSpeakMixedOptions {
  slow?: boolean;
  englishAccent?: "en-US" | "en-GB";
  preferEnglishShortWords?: boolean;
  fetchImpl?: typeof fetch;
}

/**
 * Synthesize Vietnamese, English, or mixed Vietnamese + English text via Google Text-to-Speech.
 * Vietnamese runs use `tl=vi` and English runs use `tl=en-US` (or `tl=en-GB`).
 */
export async function googleSpeakMixed(
  text: string,
  opts: GoogleSpeakMixedOptions = {},
): Promise<Buffer> {
  const slow = Boolean(opts.slow);
  const enLang: GoogleTtsLang = opts.englishAccent === "en-GB" ? "en-GB" : "en-US";
  const fetchImpl = opts.fetchImpl ?? fetch;

  const segments = splitByLanguage(text, {
    preferEnglishShortWords: opts.preferEnglishShortWords,
  });
  if (!segments.length) {
    return googleSpeak(text, "vi", slow, fetchImpl);
  }

  const tasks: { lang: GoogleTtsLang; chunk: string }[] = [];
  for (const seg of segments) {
    const targetLang: GoogleTtsLang = seg.lang === "en" ? enLang : "vi";
    for (const chunk of chunkForGoogleTts(seg.text, 175)) {
      tasks.push({ lang: targetLang, chunk });
    }
  }
  if (!tasks.length) {
    return googleSpeak(text, "vi", slow, fetchImpl);
  }

  const buffers = await mapWithConcurrency(tasks, 4, (t) =>
    googleTtsChunk(t.chunk, t.lang, slow, fetchImpl),
  );
  return Buffer.concat(buffers);
}
