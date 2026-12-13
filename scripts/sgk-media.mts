// Gives every written lesson up to 10 pictures (Wikimedia Commons) and 2 videos (YouTube), in the background, with the free Gemini keys.
//   npx tsx scripts/sgk-media.mts [lesson id…]      no ids: every lesson, fewest pictures first, until nothing is left
// Gemini looks at the candidates and picks; nothing is added just to reach the number. Videos are matched by title from
// the channel lists (video-theo-sach.json, video-them.json) and checked with YouTube's oEmbed.
import fs from "node:fs";
import path from "node:path";
import { getAiClient } from "../src/server/aiPool";

const WANT = 10, ROUNDS = 3, MODEL = "gemini-3.8-flash", UA = { "User-Agent": "EducationApp/1.0" };
const SGK = path.join(process.cwd(), "ke-hoach", "sgk");
const json = (f: string, d: any) => { try { return JSON.parse(fs.readFileSync(path.join(SGK, f), "utf8")); } catch { return d; } };
const save = (f: string, v: any) => fs.writeFileSync(path.join(SGK, f), JSON.stringify(v));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const log = (...a: any[]) => console.log(new Date().toTimeString().slice(0, 8), ...a);
const LIST: any[] = json("danh-sach-bai.json", []);
const only = process.argv.slice(2);
const state: Record<string, { rounds: number; seen: string[]; used: string[]; vid?: 1 }> = json("media-trang-thai.json", {});
const st = (x: any) => (state[x.id] ??= { rounds: 0, seen: [], used: [] });
const looked: Record<string, 1> = json("anh-da-xem.json", {});

const file = (x: any) => path.join(SGK, "bai", x.thuMuc, `${x.id}.md`);
const nameOf = (s: string) => s.split("|")[0].trim();
function read(x: any) {
  if (!fs.existsSync(file(x))) return null;
  const t = fs.readFileSync(file(x), "utf8").replace(/\r\n/g, "\n"), m = /^---\n([\s\S]*?\n)---\n/.exec(t);
  if (!m) return null;
  const list = (k: string) => ((new RegExp(`^${k}:[^\\n]*\\n((?:[ \\t]+-[^\\n]*\\n)*)`, "m").exec(m[1]) || [])[1] || "").split("\n").map((s) => s.replace(/^\s*-\s*/, "").trim()).filter(Boolean);
  return { head: m[1], body: t.slice(m[0].length), images: list("images"), videos: list("videos"), hint: /^timanh:\s*(.+)$/m.exec(m[1])?.[1] || "" };
}
function setList(x: any, key: "images" | "videos", change: (now: string[]) => string[]) {
  const l = read(x); if (!l) return;
  const block = `${key}:\n${change(l[key]).map((s) => `  - ${s}\n`).join("")}`, re = new RegExp(`^${key}:[^\\n]*\\n(?:[ \\t]+-[^\\n]*\\n)*`, "m");
  fs.writeFileSync(file(x), `---\n${re.test(l.head) ? l.head.replace(re, () => block) : l.head + block}---\n${l.body}`);
}

let fails = 0;
async function ask(parts: any[]): Promise<any> {
  for (let i = 0; ; i++) {
    try {
      const r = await getAiClient().models.generateContent({ model: MODEL, contents: [{ role: "user", parts }], config: { responseMimeType: "application/json", temperature: 0.2 } });
      const v = JSON.parse(String(r.text || "{}").replace(/^```(?:json)?|```$/g, "").trim()); fails = 0; return v;
    } catch (e) { fails++; if (i >= 2) throw e; await sleep(fails > 8 ? 600_000 : 20_000 * (i + 1)); }
  }
}

// ---- videos
type Vid = { id: string; title: string; text: string };
const pool = new Map<string, Vid>();
function collect(v: any, ctx: string) {
  if (typeof v === "string") { const m = /^([\w-]{11}) \| (.+)$/.exec(v); if (m && !pool.has(m[1])) pool.set(m[1], { id: m[1], title: m[2], text: `${m[2]} ${ctx}` }); return; }
  if (Array.isArray(v)) { if (/^[\w-]{11}$/.test(v[0]) && typeof v[1] === "string") return collect(`${v[0]} | ${v[1]}`, ctx); v.forEach((y) => collect(y, ctx)); return; }
  if (v && typeof v === "object") {
    const own = Object.values(v).filter((y): y is string => typeof y === "string"), id = own.find((y) => /^[\w-]{11}$/.test(y)), title = own.filter((y) => y !== id && !/^https?:/.test(y)).sort((a, b) => b.length - a.length)[0];
    if (id && title) return collect(`${id} | ${title}`, ctx);
    for (const [k, y] of Object.entries(v)) if (typeof y !== "string" || /^[\w-]{11} \|/.test(y)) collect(y, `${ctx} ${k} ${own.join(" ")}`);
  }
}
for (const [k, v] of Object.entries(json("video-theo-sach.json", {}))) { const [m, g] = k.replace(/b$/, "").split("-"); collect(v, `${({ toan: "Toán", van: "Ngữ văn", sudia: "Lịch sử và Địa lí", tin: "Tin học", gdcd: "GDCD" } as any)[m] || "KHTN"} ${g} Kết nối tri thức`); }
collect(json("video-them.json", {}).danhSach, "");
const SUBJECT: Record<string, RegExp> = { toan: /toán/i, van: /ngữ văn|soạn văn|\bvăn [6-9]/i, khtn: /khtn|khoa học tự nhiên|vật l[íý]|h[oó][aá] học|sinh học/i, sudia: /lịch sử|địa l[íý]|ls ?& ?[dđ]l/i, anh: /tiếng anh|english|global success/i, tin: /tin học|\btin [6-9]/i, gdcd: /gdcd|giáo dục công dân/i };
const STOP = new Set("bai giang giai ket noi tri thuc lop sach va cua cac mot so trong voi kntt ls dl phan tiet hoc ki tap giao duc cong dan khtn ngu van toan tin".split(" "));
const words = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
const nameCount: Record<string, number> = {}; for (const x of LIST) nameCount[`${x.mon}${x.lop}${x.ten}`] = (nameCount[`${x.mon}${x.lop}${x.ten}`] || 0) + 1;
const byBook: Record<string, (Vid & { w: Set<string> })[]> = {};
for (const v of pool.values()) {
  if (/chân trời|cánh diều|giáo án|powerpoint|sbt|sách bài tập|vở bài tập/i.test(v.title) || !/kết nối|kntt|global success/i.test(v.text)) continue;
  const g = /(?:lớp|toán|văn|nhiên|khtn|l[íý]|học|anh|tin|dân|gdcd|success|[đd]l)\s*(?:lớp\s*)?([6-9])\b/i.exec(v.text)?.[1]; if (!g) continue;
  for (const [m, re] of Object.entries(SUBJECT)) if (re.test(v.text)) (byBook[`${m}-${g}`] ??= []).push({ ...v, w: new Set(words(v.title)) });
}
async function videos(x: any) {
  const now = read(x)!.videos, [m, g] = x.thuMuc.split("-"); if (now.length >= 2 || (m !== "anh" && nameCount[`${x.mon}${x.lop}${x.ten}`] > 1)) return;
  const t = [...new Set(words(x.ten.replace(/\(.*?\)/g, " ")))], unit = /unit\s*(\d+)/i.exec(x.nhan || "")?.[1], no = /(\d+[ab]?)/i.exec(x.nhan || "")?.[1]?.toLowerCase();
  const fit = (byBook[`${m}-${g}`] || []).map((v) => {
    const vn = /bài\s*(\d+\s*[ab]?)/i.exec(v.title)?.[1]?.replace(/\s/g, "").toLowerCase(), hit = t.filter((w) => v.w.has(w)).length / (t.length || 1);
    if (m === "anh") return { v, s: unit && new RegExp(`unit\\s*0?${unit}\\b`, "i").test(v.title) ? 1 : 0 };
    return { v, s: t.length < 2 && vn !== no ? 0 : no && vn && vn !== no && m !== "van" ? 0 : hit };
  }).filter((o) => o.s >= 0.8).sort((a, b) => b.s - a.s);
  const add: string[] = [], from = new Set<string>();
  for (const { v } of fit.slice(0, 8)) {
    if (now.length + add.length >= 2) break;
    if (now.some((s) => s.startsWith(v.id))) continue;
    try { const r = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${v.id}`, { signal: AbortSignal.timeout(9000) }); if (!r.ok) continue; const o: any = await r.json(); if (from.has(o.author_name)) continue; from.add(o.author_name); add.push(`${v.id} | Bài giảng trên kênh ${o.author_name.replace(/\|/g, " ")}.`); } catch {}
    await sleep(250);
  }
  if (add.length) setList(x, "videos", (n) => [...n, ...add].slice(0, 2));
}

// ---- pictures
async function queries(xs: any[]) {
  const r = await ask([{ text: `Tìm ảnh minh họa cho bài học THCS Việt Nam trên Wikimedia Commons. Với TỪNG bài cho 4 cụm từ tìm kiếm TIẾNG ANH ngắn (2–3 từ), mỗi cụm nhắm một thứ NHÌN THẤY ĐƯỢC khác nhau: đồ vật, sinh vật, hiện tượng, sơ đồ, thí nghiệm, địa danh, di tích, nhân vật lịch sử, hoạt động, bối cảnh tác phẩm. Không dùng từ trừu tượng. Không lặp các cụm đã dùng.
Trả về JSON: {"items":[{"id":"…","q":["…","…","…","…"]}]}

${xs.map((x) => { const l = read(x)!; return `id: ${x.id}\n${x.mon} ${x.lop}: ${x.ten}\n${l.hint ? `gợi ý: ${l.hint}\n` : ""}${st(x).used.length ? `đã dùng: ${st(x).used.join("; ")}\n` : ""}${(l.body.split("## Kiến thức cần nhớ")[1] || "").replace(/\s+/g, " ").slice(0, 400)}`; }).join("\n\n")}` }]);
  return Object.fromEntries((r.items || []).map((i: any) => [i.id, (i.q || []).map(String).slice(0, 4)])) as Record<string, string[]>;
}
let gate: Promise<any> = Promise.resolve(), pause = 2100;
async function search(q: string): Promise<{ name: string; thumb: string; about: string }[]> {
  for (let i = 0; i < 4; i++) {
    const turn = gate; gate = gate.then(() => sleep(pause)); await turn;
    try {
      const r = await fetch(`https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ action: "query", format: "json", generator: "search", gsrnamespace: "6", gsrlimit: "12", gsrsearch: `${q} filetype:bitmap|drawing`, prop: "imageinfo", iiprop: "url|mime|size|extmetadata", iiextmetadatafilter: "ImageDescription", iiurlwidth: "250" })}`, { headers: UA, signal: AbortSignal.timeout(20000) });
      if (r.ok) return Object.values<any>(((await r.json()) as any).query?.pages || {}).sort((a, b) => a.index - b.index).map((p) => ({ name: p.title.replace(/^File:/, ""), i: p.imageinfo?.[0] })).filter((c) => c.i && /^image\/(jpeg|png|svg|webp)/.test(c.i.mime) && (/svg/.test(c.i.mime) || c.i.width >= 300)).map((c) => ({ name: c.name, thumb: c.i.thumburl || c.i.url, about: String(c.i.extmetadata?.ImageDescription?.value || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 110) }));
      const wait = Number(r.headers.get("retry-after")) * 1000 || 30_000 * (i + 1);
      pause = Math.min(pause + 400, 6000); gate = gate.then(() => sleep(wait)); await sleep(wait);
    } catch { await sleep(5000); }
  }
  return [];
}
async function thumb(url: string) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
      if (r.ok) return { inlineData: { mimeType: (r.headers.get("content-type") || "image/jpeg").split(";")[0], data: Buffer.from(await r.arrayBuffer()).toString("base64") } };
      if (r.status !== 429) return null;
    } catch {}
    await sleep(8000 * (i + 1));
  }
  return null;
}
async function pictures(x: any, q: string[]) {
  const s = st(x), l = read(x); if (!l) return;
  const had = new Set([...l.images.map(nameOf), ...s.seen].map((n) => n.toLowerCase()));
  const found: Awaited<ReturnType<typeof search>>[] = []; for (const w of q) found.push(await search(w));
  const cand: { name: string; thumb: string; about: string }[] = [];
  for (let r = 0; r < 12 && cand.length < 24; r++) for (const f of found) { const c = f[r]; if (c && cand.length < 24 && !had.has(c.name.toLowerCase())) { had.add(c.name.toLowerCase()); cand.push(c); } }
  const pics: { c: (typeof cand)[0]; p: any }[] = [];
  for (let i = 0; i < cand.length; i += 3) pics.push(...(await Promise.all(cand.slice(i, i + 3).map(async (c) => ({ c, p: await thumb(c.thumb) })))).filter((o) => o.p));
  if (pics.length) {
    const need = WANT - l.images.length;
    const r = await ask([{ text: `Bạn là giáo viên THCS Việt Nam chọn ảnh minh hoạ. Bài: ${x.mon} ${x.lop} – ${x.ten}.
Nội dung: ${(l.body.split("## Kiến thức cần nhớ")[1] || "").replace(/\s+/g, " ").slice(0, 500)}
NHÌN từng ảnh rồi chọn nhiều nhất ${need} ảnh, xếp ảnh giúp hiểu bài nhất lên đầu: ý chính trước, rồi vật thật, thí nghiệm, địa danh, bối cảnh. Các ảnh phải khác nhau, vừa sức lớp ${x.lop}.
KHÔNG chọn: lạc đề, mờ, chữ nước ngoài dày đặc, logo, phản cảm, máu me, bản đồ Việt Nam hoặc Biển Đông (dễ thiếu Hoàng Sa, Trường Sa), cờ hay biểu tượng gây tranh cãi. Thà thiếu còn hơn sai.
caption: một câu tiếng Việt 8–25 chữ, chỉ nói điều NHÌN THẤY trong ảnh và nối với bài; không đoán tên người, tên nơi.
Trả về JSON: {"picks":[{"n":1,"caption":"…"}]}` }, ...pics.flatMap((o, i) => [{ text: `Ảnh ${i + 1}: ${o.c.name}. ${o.c.about}` }, o.p])]);
    const picks = (r.picks || []).map((p: any) => ({ name: pics[Number(p.n) - 1]?.c.name, cap: String(p.caption || "").replace(/[|\r\n]+/g, " ").trim() })).filter((p: any) => p.name && p.cap.length > 12).slice(0, need);
    setList(x, "images", (now) => { const n = new Set(now.map((y) => nameOf(y).toLowerCase())); return [...now, ...picks.filter((p: any) => !n.has(p.name.toLowerCase())).map((p: any) => `${p.name} | ${p.cap}`)].slice(0, WANT); });
    for (const p of picks) looked[`${x.id}|${p.name}|${p.cap}`] = 1;
    save("anh-da-xem.json", looked);
  }
  s.seen.push(...cand.map((c) => c.name)); s.used.push(...q); s.rounds++;
  log(`${x.id}: ${l.images.length} → ${read(x)!.images.length} ảnh, ${read(x)!.videos.length} video`);
}

const ready = () => LIST.filter((x) => (!only.length || only.includes(x.id)) && fs.existsSync(file(x)));
const open = (x: any) => st(x).rounds < ROUNDS && read(x)!.images.length < WANT;
log(`kho video: ${pool.size}, theo sách: ${Object.entries(byBook).map(([k, v]) => `${k} ${v.length}`).join(", ")}`);
for (let idle = 0; idle < 45; ) {
  for (const x of ready().filter((y) => !st(y).vid)) { await videos(x); st(x).vid = 1; }
  save("media-trang-thai.json", state);
  const todo = ready().filter(open).map((x) => ({ x, n: read(x)!.images.length + st(x).rounds * 4 })).sort((a, b) => a.n - b.n).slice(0, 6).map((o) => o.x);
  if (!todo.length) { if (only.length) break; idle++; await sleep(60_000); continue; }
  idle = 0;
  try {
    const q = await queries(todo);
    await Promise.all([0, 1].map(async (k) => { for (let i = k; i < todo.length; i += 2) try { await pictures(todo[i], q[todo[i].id] || read(todo[i])!.hint.split(";").map((s) => s.trim()).filter(Boolean)); } catch (e: any) { log("lỗi", todo[i].id, String(e?.message || e).slice(0, 90)); } }));
  } catch (e: any) { log("lỗi từ khoá", String(e?.message || e).slice(0, 90)); await sleep(60_000); }
  save("media-trang-thai.json", state);
}
const all = ready();
log(`XONG: ${all.filter((x) => read(x)!.images.length >= WANT).length}/${all.length} bài đủ ${WANT} ảnh, ${all.filter((x) => read(x)!.videos.length >= 2).length} bài đủ 2 video`);
process.exit(0);
