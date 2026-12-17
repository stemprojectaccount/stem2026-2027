// Pictures and YouTube videos for a lesson (POST /api/lesson-media). Used for lessons students make themselves and,
// through scripts/sgk-media.mts, to fill in the textbook lessons.
// The AI never hands a link to a student: it only writes search words and picks from what was really found.
//  - pictures: Wikimedia Commons search (free licences, author shown). No AI key → the picture of the matching
//    Vietnamese Wikipedia article, so this half still works.
//  - videos: YouTube's own search (YOUTUBE_API_KEY, free: about 100 searches a day, strict safe search). Without
//    that key: Google Search through Gemini (paid Gemini keys only), each id checked with YouTube oEmbed.
import type { Express } from "express";
import { getAiClient } from "./aiPool";
import { allow } from "./rateLimit";
import type { LessonImage, LessonVideo } from "../types";

const MODEL = "gemini-3.8-flash";
const UA = { "User-Agent": "EducationApp/1.0" };
const clip = (v: unknown, n: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const plain = (html: unknown) => clip(String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'"), 200);

export interface MediaRequest { title: string; subject?: string; grade?: string; summary?: string }
export interface LessonMedia { images: LessonImage[]; videos: LessonVideo[] }

async function getJson(url: string): Promise<any | null> {
  try {
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(12_000) });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

// ---------- pictures ----------
interface FoundImage extends LessonImage { name: string; about: string }

function toImage(p: any): FoundImage | null {
  const info = p?.imageinfo?.[0];
  if (!info || !/^image\/(svg|png|jpe?g|webp|gif)/.test(info.mime) || Math.min(info.width, info.height) < 200) return null;
  const m = info.extmetadata || {};
  return {
    name: String(p.title).replace(/^File:/, ""),
    about: plain(m.ImageDescription?.value),
    src: info.thumburl || info.url,
    page: info.descriptionurl,
    width: info.thumbwidth || info.width,
    height: info.thumbheight || info.height,
    author: plain(m.Artist?.value).slice(0, 90) || "Wikimedia Commons",
    license: plain(m.LicenseShortName?.value) || "Xem trang nguồn",
    caption: "",
  };
}
const IMAGE_PROPS = { prop: "imageinfo", iiprop: "url|mime|size|extmetadata", iiurlwidth: "960", iiextmetadatafilter: "LicenseShortName|Artist|ImageDescription" };

async function searchCommons(query: string, limit = 6): Promise<FoundImage[]> {
  const q = new URLSearchParams({ action: "query", format: "json", generator: "search", gsrnamespace: "6", gsrlimit: String(limit), gsrsearch: `filetype:bitmap|drawing ${query}`, ...IMAGE_PROPS });
  const data = await getJson(`https://commons.wikimedia.org/w/api.php?${q}`);
  return Object.values<any>(data?.query?.pages || {}).sort((a, b) => a.index - b.index).map(toImage).filter((x): x is FoundImage => !!x);
}

/** Lead picture of the Vietnamese Wikipedia article about the topic; the article's title must share the topic's words. */
async function wikipediaImage(title: string): Promise<LessonImage[]> {
  const q = new URLSearchParams({ action: "query", format: "json", generator: "search", gsrsearch: title, gsrlimit: "3", prop: "pageimages", piprop: "name", pilicense: "free" });
  const data = await getJson(`https://vi.wikipedia.org/w/api.php?${q}`);
  const words = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1);
  const want = new Set(words(title));
  for (const p of Object.values<any>(data?.query?.pages || {}).sort((a, b) => a.index - b.index)) {
    const have = words(p.title);
    if (!p.pageimage || !have.length || have.some((w) => !want.has(w))) continue; // "Quang hợp" for "Quang hợp ở thực vật", never a loose match
    const info = await getJson(`https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ action: "query", format: "json", titles: `File:${p.pageimage}`, ...IMAGE_PROPS })}`);
    const img = toImage(Object.values<any>(info?.query?.pages || {})[0]);
    if (img) {
      const { name: _n, about: _a, ...rest } = img;
      return [{ ...rest, caption: p.title }];
    }
  }
  return [];
}

// ---------- videos ----------
async function checkVideo(id: string): Promise<LessonVideo | null> {
  const data = await getJson(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
  return data?.title ? { id, title: clip(data.title, 140), channel: clip(data.author_name, 80), note: "" } : null;
}

const english = (req: MediaRequest) => /anh|english/i.test(req.subject || "");

/** YouTube Data API: only embeddable videos, strict safe search. null = no key, so use the other way. */
async function searchYouTube(req: MediaRequest): Promise<LessonVideo[] | null> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return null;
  const q = new URLSearchParams({
    part: "snippet", type: "video", maxResults: "8", safeSearch: "strict", videoEmbeddable: "true", regionCode: "VN",
    relevanceLanguage: english(req) ? "en" : "vi", q: `${req.title} ${req.subject || ""} ${req.grade || ""}`.trim(),
  });
  // the key goes in a header, so it never shows up in a logged address
  const r = await fetch(`https://www.googleapis.com/youtube/v3/search?${q}`, { headers: { "x-goog-api-key": key }, signal: AbortSignal.timeout(12_000) });
  if (!r.ok) throw new Error(`YouTube API HTTP ${r.status}`);
  const d: any = await r.json();
  return (d.items || []).filter((x: any) => x?.id?.videoId).map((x: any) => ({ id: x.id.videoId, title: plain(x.snippet?.title).slice(0, 140), channel: plain(x.snippet?.channelTitle).slice(0, 80), note: "" }));
}

/** Ids of the videos Google Search really returned: from the answer text and from the pages it is grounded on. */
async function searchVideos(req: MediaRequest): Promise<LessonVideo[]> {
  const direct = await searchYouTube(req).catch((e) => (console.warn("[media]", String(e?.message || e).slice(0, 80)), null));
  if (direct) return direct;
  const r = await getAiClient().models.generateContent({
    model: MODEL,
    contents: `Dùng Google Search tìm video YouTube dạy bài "${req.title}" (${req.subject || "THCS"} ${req.grade || ""}, chương trình Việt Nam) cho học sinh 11–15 tuổi.
Tìm với từ khoá như: site:youtube.com ${req.title} ${req.subject || ""} ${req.grade || ""}.
Ưu tiên ${english(req) ? "kênh dạy tiếng Anh (British Council, BBC Learning English) hoặc giáo viên Việt Nam" : "video tiếng Việt của kênh giáo dục hoặc giáo viên"}, đúng bài, dưới 25 phút.
Chép nguyên văn tối đa 6 đường dẫn dạng https://www.youtube.com/watch?v=… có trong kết quả tìm kiếm, mỗi dòng một đường dẫn. Không tự nghĩ ra đường dẫn. Không có thì trả lời: KHONG CO.`,
    config: { tools: [{ googleSearch: {} }], temperature: 0 },
  });
  const c = r.candidates?.[0];
  const pages: string[] = (c?.groundingMetadata?.groundingChunks || []).map((g: any) => g?.web?.uri).filter(Boolean);
  // grounding links are Google redirects: follow them to read the real address
  const real = await Promise.all(
    pages.slice(0, 10).map((u) => fetch(u, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(6000) }).then((x) => x.headers.get("location") || u).catch(() => "")),
  );
  const ids = [...`${real.join("\n")}\n${r.text || ""}`.matchAll(/(?:youtube\.com\/(?:watch\?(?:[^\s"')]*&)?v=|embed\/)|youtu\.be\/)([\w-]{11})/g)].map((m) => m[1]);
  const checked = await Promise.all([...new Set(ids)].slice(0, 8).map(checkVideo));
  return checked.filter((v): v is LessonVideo => !!v);
}

// ---------- AI: search words, then choosing ----------
const parse = (t: string | undefined) => JSON.parse(String(t || "{}").replace(/^```(?:json)?|```$/g, "").trim());

async function imageQueries(req: MediaRequest): Promise<string[]> {
  const r = await getAiClient().models.generateContent({
    model: MODEL,
    contents: `Bài học THCS: "${req.title}" (${req.subject || ""} ${req.grade || ""}). ${clip(req.summary, 500)}
Viết 3 cụm từ tìm kiếm TIẾNG ANH ngắn (2–4 từ) để tìm sơ đồ hoặc ảnh minh hoạ trên Wikimedia Commons giúp học sinh hiểu bài. Cụ thể, tránh từ chung chung.
Trả về JSON: {"queries":["…","…","…"]}`,
    config: { responseMimeType: "application/json", temperature: 0.2 },
  });
  return (parse(r.text).queries || []).map((q: unknown) => clip(q, 60)).filter(Boolean).slice(0, 3);
}

async function choose(req: MediaRequest, images: FoundImage[], videos: LessonVideo[]): Promise<LessonMedia> {
  if (!images.length && !videos.length) return { images: [], videos: [] };
  const r = await getAiClient().models.generateContent({
    model: MODEL,
    contents: `Chọn ảnh và video cho bài học THCS "${req.title}" (${req.subject || ""} ${req.grade || ""}). ${clip(req.summary, 500)}
ẢNH:\n${images.map((x, i) => `${i}. ${x.name} — ${x.about.slice(0, 140)}`).join("\n") || "(không có)"}
VIDEO:\n${videos.map((v, i) => `${i}. ${v.title} — kênh ${v.channel}`).join("\n") || "(không có)"}
Chỉ chọn cái ĐÚNG nội dung bài này, đúng trình độ, phù hợp học sinh 11–15 tuổi. Tối đa 3 ảnh khác nhau và 2 video. Bỏ ảnh chân dung không liên quan, logo, bìa sách, ảnh gây sợ, bản đồ có tranh chấp. Không có cái hợp thì để mảng rỗng, đừng chọn cho đủ.
caption: một câu tiếng Việt nói ảnh cho thấy gì (chỉ dựa vào tên và mô tả). note: tối đa 12 chữ, video giúp gì.
Trả về JSON: {"images":[{"i":0,"caption":"…"}],"videos":[{"i":0,"note":"…"}]}`,
    config: { responseMimeType: "application/json", temperature: 0.1 },
  });
  const d = parse(r.text);
  return {
    images: (d.images || []).filter((x: any) => images[x?.i]).slice(0, 3).map((x: any) => {
      const { name: _n, about: _a, ...img } = images[x.i];
      return { ...img, caption: clip(x.caption, 160) };
    }),
    videos: (d.videos || []).filter((x: any) => videos[x?.i]).slice(0, 2).map((x: any) => ({ ...videos[x.i], note: clip(x.note, 80) })),
  };
}

export async function findLessonMedia(req: MediaRequest, want: { images?: boolean; videos?: boolean } = { images: true, videos: true }): Promise<LessonMedia> {
  const [images, videos] = await Promise.all([
    want.images === false ? [] : imageQueries(req).then(async (qs) => {
      const all = (await Promise.all(qs.map((q) => searchCommons(q)))).flat();
      return [...new Map(all.map((x) => [x.name, x])).values()].slice(0, 15);
    }).catch(() => null),
    want.videos === false ? [] : searchVideos(req).catch(() => [] as LessonVideo[]),
  ]);
  // AI unavailable: no picking possible, so only the strictly matched Wikipedia picture and no video
  if (images === null) return { images: await wikipediaImage(req.title), videos: [] };
  return choose(req, images, videos);
}

const cache = new Map<string, LessonMedia>();

export function registerLessonMediaRoutes(app: Express) {
  app.post("/api/lesson-media", async (req, res) => {
    const body: MediaRequest = { title: clip(req.body?.title, 160), subject: clip(req.body?.subject, 60), grade: clip(req.body?.grade, 20), summary: clip(req.body?.summary, 600) };
    if (!body.title) return res.status(400).json({ success: false, error: "Thiếu tên bài học." });
    const key = `${body.title}|${body.subject}|${body.grade}`.toLowerCase();
    const hit = cache.get(key);
    if (hit) return res.json({ success: true, ...hit });
    if (!allow(`media:${req.ip}`, 6)) return res.status(429).json({ success: false, error: "Bạn tìm hơi nhanh, thử lại sau một phút." });
    try {
      const media = await findLessonMedia(body);
      if (media.images.length || media.videos.length) {
        if (cache.size > 500) cache.clear();
        cache.set(key, media);
      }
      res.json({ success: true, ...media });
    } catch (err: any) {
      console.warn("[media]", String(err?.message || err).slice(0, 160));
      res.status(503).json({ success: false, error: "Chưa tìm được ảnh và video lúc này." });
    }
  });
}
