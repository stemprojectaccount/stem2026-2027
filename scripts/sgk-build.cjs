// Textbook lessons: ke-hoach/sgk/bai/<folder>/<id>.md  →  public/sgk/<folder>.json + public/sgk/index.json
//   node scripts/sgk-build.cjs            all folders
//   node scripts/sgk-build.cjs toan-6-1   one folder (index.json is always rebuilt from every folder)
//   node scripts/sgk-build.cjs --checked  only lessons whose answers the second AI (sgk-check.mts) agreed with: what gets published.
//                                         "checked: yes" in a lesson's front matter means a person settled the disagreement.
// Lessons with an error are reported and left out, so a half-written lesson never reaches students.
// Pictures are Wikimedia Commons file names and videos are YouTube ids: both are looked up here, and one that
// does not exist is dropped (writers, human or AI, do get these wrong). Results are kept in link-cache.json.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const katex = require("katex");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "ke-hoach", "sgk", "bai");
const OUT = path.join(ROOT, "public", "sgk");
const CACHE_FILE = path.join(ROOT, "ke-hoach", "sgk", "link-cache.json");
const LIST = JSON.parse(fs.readFileSync(path.join(ROOT, "ke-hoach", "sgk", "danh-sach-bai.json"), "utf8"));
const SUBJECT = { toan: "math", van: "literature", anh: "english", khtn: "science", sudia: "social", tin: "informatics", gdcd: "civic" };
const CHECKED_ONLY = process.argv.includes("--checked");
const AUDIO_FILE = path.join(ROOT, "ke-hoach", "sgk", "audio.json"), AUDIO = fs.existsSync(AUDIO_FILE) ? JSON.parse(fs.readFileSync(AUDIO_FILE, "utf8")) : {}; // sgk-audio.mts
const CHECK_FILE = path.join(ROOT, "ke-hoach", "sgk", "kiem-tra-cheo.json");
const checks = CHECKED_ONLY && fs.existsSync(CHECK_FILE) ? JSON.parse(fs.readFileSync(CHECK_FILE, "utf8")) : {};
const LOOK_FILE = path.join(ROOT, "ke-hoach", "sgk", "kiem-tra-anh.json");
const looks = CHECKED_ONLY && fs.existsSync(LOOK_FILE) ? JSON.parse(fs.readFileSync(LOOK_FILE, "utf8")) : {}; // by sgk-image-check.mts
const hashOf = (l) => crypto.createHash("sha1").update(l.content + JSON.stringify(l.quiz)).digest("hex").slice(0, 12); // same as sgk-check.mts
const MAX_SHOWN = 10; // pictures per published lesson
const SECTIONS = ["Mục tiêu", "Kiến thức cần nhớ", "Ví dụ", "Dễ nhầm", "Tóm tắt"];

const cache = fs.existsSync(CACHE_FILE) ? JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")) : { images: {}, videos: {} };
const saveCache = () => fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 1));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const plain = (html) => String(html || "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

/** Front matter ("key: value" and "key:" + "  - item" lists) and the body. */
function parseFile(text) {
  const m = /^﻿?---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(text);
  if (!m) return null;
  const meta = {};
  let list = null;
  for (const line of m[1].split(/\r?\n/)) {
    const item = /^\s*-\s+(.+)$/.exec(line);
    if (item && list) { meta[list].push(item[1].trim()); continue; }
    const kv = /^([a-zA-Z]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    if (["images", "videos", "sources"].includes(kv[1])) { list = kv[1]; meta[list] = []; } else { list = null; meta[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, ""); }
  }
  return { meta, body: m[2].replace(/\r\n/g, "\n").trim() };
}

/** "1. …\nA. …\nB. …\nC. …\nD. …\nĐáp án: B\nGiải thích: …" */
function parseQuestions(text, errors) {
  const out = [];
  const blocks = text.split(/\n(?=\s*(?:Câu\s*)?\d+[.):]\s)/).map((b) => b.trim()).filter((b) => /^(?:Câu\s*)?\d+[.):]\s/.test(b));
  blocks.forEach((b, i) => {
    const q = /^(?:Câu\s*)?\d+[.):]\s*([\s\S]*?)\n\s*A[.)]\s/.exec(b);
    const opts = ["A", "B", "C", "D"].map((l, k) => {
      const next = ["B[.)]\\s", "C[.)]\\s", "D[.)]\\s", "(?:\\*\\*)?Đáp án"][k];
      return new RegExp(`\\n\\s*${l}[.)]\\s*([\\s\\S]*?)\\n\\s*${next}`).exec(b)?.[1].trim();
    });
    const ans = /Đáp án(?: đúng)?\s*:?\s*(?:\*\*)?\s*([ABCD])\b/.exec(b)?.[1];
    const why = /Giải thích\s*:?\s*(?:\*\*)?\s*([\s\S]+)$/.exec(b)?.[1].trim();
    if (!q || opts.some((o) => !o) || !ans || !why) return errors.push(`câu ${i + 1} sai mẫu (cần A–D, Đáp án, Giải thích)`);
    if (new Set(opts).size < 4) errors.push(`câu ${i + 1} có phương án trùng nhau`);
    out.push({ question: q[1].trim(), options: opts, correctIndex: "ABCD".indexOf(ans), explanation: why });
  });
  return out;
}

function checkMath(text, errors) {
  if ((text.match(/(?<!\\)\$/g) || []).length % 2) errors.push("số dấu $ bị lẻ");
  for (const m of text.matchAll(/(?<!\\)\$\$([\s\S]+?)\$\$|(?<!\\)\$([^$\n]+?)\$/g)) {
    try {
      katex.renderToString(m[1] || m[2], { throwOnError: true, strict: false });
    } catch (e) {
      errors.push(`công thức lỗi: ${(m[1] || m[2]).slice(0, 50)} (${String(e.message).slice(0, 60)})`);
    }
  }
}

const UA = { "User-Agent": "EducationApp/1.0" };
async function getJson(url) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
      if (r.status === 429 || r.status >= 500) throw new Error(`HTTP ${r.status}`);
      return { status: r.status, data: r.ok ? await r.json() : null };
    } catch (e) {
      if (i === 3) return { status: 0, error: String(e.message || e) };
      await sleep(1500 * (i + 1));
    }
  }
}

async function lookUpImages(names) {
  const todo = [...new Set(names)].filter((n) => !(n in cache.images));
  for (let i = 0; i < todo.length; i += 40) {
    const part = todo.slice(i, i + 40);
    const q = new URLSearchParams({ action: "query", format: "json", redirects: "1", prop: "imageinfo", iiprop: "url|mime|size|extmetadata", iiurlwidth: "960", iiextmetadatafilter: "LicenseShortName|Artist|LicenseUrl", titles: part.map((n) => `File:${n}`).join("|") });
    const { status, data } = await getJson(`https://commons.wikimedia.org/w/api.php?${q}`);
    if (status !== 200) { console.log(`  ! Wikimedia không trả lời (${status}), chạy lại sau`); continue; } // not cached: unknown, not missing
    const back = {};
    for (const r of [...(data.query?.normalized || []), ...(data.query?.redirects || [])]) back[r.to] = back[r.from] || r.from;
    const found = {};
    for (const p of Object.values(data.query?.pages || {})) {
      const info = p.imageinfo?.[0];
      let t = p.title;
      while (back[t] && back[t] !== t) t = back[t];
      if (info && /^image\//.test(info.mime)) {
        found[t.replace(/^File:/, "")] = {
          src: info.thumburl || info.url, page: info.descriptionurl,
          width: info.thumbwidth || info.width, height: info.thumbheight || info.height,
          author: plain(info.extmetadata?.Artist?.value).slice(0, 90) || "Wikimedia Commons",
          license: plain(info.extmetadata?.LicenseShortName?.value) || "Xem trang nguồn",
        };
      }
    }
    for (const n of part) cache.images[n] = found[n] || found[n.replace(/_/g, " ")] || null;
    saveCache();
    await sleep(300);
  }
}

async function lookUpVideos(ids) {
  for (const id of [...new Set(ids)].filter((v) => !(v in cache.videos))) {
    if (!/^[\w-]{11}$/.test(id)) { cache.videos[id] = null; continue; }
    const { status, data } = await getJson(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
    if (status === 200) cache.videos[id] = { title: data.title, channel: data.author_name };
    else if ([400, 401, 403, 404].includes(status)) cache.videos[id] = null; // missing, private or embedding turned off
    else console.log(`  ! YouTube không trả lời cho ${id} (${status}), chạy lại sau`);
    await sleep(120);
  }
  saveCache();
}

/** One lesson file → its parts and everything wrong with it. No network, no writing. */
function readLesson(text, id) {
  const errors = [];
  const p = parseFile(text);
  if (!p) return { errors: ["thiếu phần đầu --- … ---"] };
  if (p.meta.id !== id) errors.push(`id "${p.meta.id}" khác tên file`);
  const [content, ...rest] = p.body.split(/\n(?=## Câu hỏi)/);
  for (const s of SECTIONS) if (!new RegExp(`^## ${s}`, "m").test(content)) errors.push(`thiếu mục "${s}"`);
  const words = content.split(/\s+/).length;
  if (words < 220) errors.push(`bài quá ngắn (${words} chữ)`);
  const quiz = parseQuestions(rest.join("\n"), errors);
  if (quiz.length < 4) errors.push(`mới có ${quiz.length} câu hỏi, cần 4`);
  checkMath(p.body, errors);
  if (/�|lorem ipsum|TODO|\[cần /i.test(p.body)) errors.push("còn chữ lỗi hoặc chỗ chưa viết");
  return { errors, meta: p.meta, content: content.trim(), quiz };
}

const split = (s) => { const i = s.indexOf("|"); return i < 0 ? [s.trim(), ""] : [s.slice(0, i).trim(), s.slice(i + 1).trim()]; };
const videoId = (s) => /(?:v=|youtu\.be\/|embed\/)([\w-]{11})/.exec(s)?.[1] || s;

async function buildFolder(folder) {
  const want = LIST.filter((x) => x.thuMuc === folder);
  const dir = path.join(SRC, folder);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".md")) : [];
  const known = new Set(want.map((x) => x.id));
  const problems = [];
  const warnings = [];
  const parsed = {};
  for (const f of files) {
    const id = f.slice(0, -3);
    if (!known.has(id)) { problems.push(`${f}: không có trong danh-sach-bai.json`); continue; }
    const p = readLesson(fs.readFileSync(path.join(dir, f), "utf8"), id);
    if (p.errors.length) { problems.push(`${f}: ${p.errors.join("; ")}`); continue; }
    parsed[id] = p;
  }
  await lookUpImages(Object.values(parsed).flatMap((p) => (p.meta.images || []).map((s) => split(s)[0].replace(/^File:/i, ""))));
  await lookUpVideos(Object.values(parsed).flatMap((p) => (p.meta.videos || []).map((s) => videoId(split(s)[0]))));

  const lessons = {}, outFile = path.join(OUT, `${folder}.json`);
  // A rewritten lesson that is not checked yet keeps its published version, so no lesson ever disappears from the app.
  const before = CHECKED_ONLY && fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, "utf8")).lessons : {};
  const hold = (id) => { held++; if (before[id]) lessons[id] = before[id]; };
  let held = 0;
  for (const x of want) {
    const p = parsed[x.id];
    if (!p) continue;
    if (CHECKED_ONLY && !/^(yes|có)$/i.test(p.meta.checked || "")) {
      const c = checks[x.id];
      if (c?.hash !== hashOf(p)) { hold(x.id); continue; } // not checked yet
      if (c.wrong.length) { hold(x.id); warnings.push(`${x.id}: hai AI ra đáp án khác nhau, giữ lại chờ sửa`); continue; }
      if (p.meta.nguon === "gemini" && c.notes.length) { hold(x.id); warnings.push(`${x.id}: bài Gemini viết có chỗ nghi ngờ, giữ lại chờ xem`); continue; }
    }
    const images = (p.meta.images || []).map((s) => {
      const [name, caption] = split(s);
      const info = cache.images[name.replace(/^File:/i, "")];
      if (!info) { warnings.push(`${x.id}: không có ảnh "${name}" trên Wikimedia`); return null; }
      if (looks[crypto.createHash("sha1").update(x.id + info.src + caption).digest("hex").slice(0, 14)]?.ok === false) { warnings.push(`${x.id}: ảnh "${name}" chưa hợp bài, tạm gỡ`); return null; }
      return { ...info, caption };
    }).filter(Boolean);
    const videos = (p.meta.videos || []).map((s) => {
      const [raw, note] = split(s);
      const id = videoId(raw);
      const info = cache.videos[id];
      if (!info) { warnings.push(`${x.id}: video ${id} không mở được`); return null; }
      return { id, title: info.title, channel: info.channel, note };
    }).filter(Boolean);
    images.splice(MAX_SHOWN);
    lessons[x.id] = { content: p.content, quiz: p.quiz, images, videos, ...(AUDIO[x.id] ? { audio: AUDIO[x.id] } : {}), ...(p.meta.review ? { review: p.meta.review } : {}) };
  }
  fs.mkdirSync(OUT, { recursive: true });
  if (files.length) fs.writeFileSync(outFile, JSON.stringify({ lessons }));
  const n = Object.keys(lessons).length;
  console.log(`${problems.length ? "✗" : "✓"} ${folder}: ${n}/${want.length} bài đạt, ${Object.values(lessons).reduce((a, l) => a + l.images.length, 0)} ảnh, ${Object.values(lessons).reduce((a, l) => a + l.videos.length, 0)} video${held ? `, giữ lại ${held} bài chưa soát xong` : ""}`);
  problems.forEach((p) => console.log("   LỖI  ", p));
  warnings.forEach((w) => console.log("   BỎ   ", w));
  return problems.length;
}

/** Table of contents of every lesson that is ready: what the library shows before any lesson is loaded. */
function buildIndex() {
  const courses = {};
  for (const x of LIST) {
    const file = path.join(OUT, `${x.thuMuc}.json`);
    if (!(x.thuMuc in buildIndex.seen)) buildIndex.seen[x.thuMuc] = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")).lessons : {};
    const body = buildIndex.seen[x.thuMuc][x.id];
    if (!body) continue;
    const key = x.thuMuc.replace(/-\d$/, "");
    const c = (courses[key] ??= { id: key, subject: SUBJECT[key.split("-")[0]], name: x.mon, grade: x.lop, series: key.startsWith("anh") ? "Global Success" : "Kết nối tri thức", terms: {} });
    (c.terms[x.hocKy] ??= []).push({ id: x.id, label: x.nhan, title: x.ten, group: x.chuong || "", ...(body.images.length ? { i: body.images.length } : {}), ...(body.videos.length ? { v: body.videos.length } : {}) });
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify({ courses: Object.values(courses) }));
  const total = Object.values(courses).reduce((a, c) => a + Object.values(c.terms).reduce((b, t) => b + t.length, 0), 0);
  console.log(`index.json: ${total}/${LIST.length} bài, ${Object.keys(courses).length}/28 cuốn`);
}
buildIndex.seen = {};

module.exports = { readLesson };

if (require.main === module) (async () => {
  const asked = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const folders = asked.length ? asked : [...new Set(LIST.map((x) => x.thuMuc))].filter((f) => fs.existsSync(path.join(SRC, f)));
  let bad = 0;
  for (const f of folders) bad += await buildFolder(f);
  buildIndex();
  process.exitCode = bad ? 1 : 0;
})();
