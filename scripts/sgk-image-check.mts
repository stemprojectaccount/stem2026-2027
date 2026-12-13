// Looks at every picture attached to a textbook lesson: does the caption say what the picture shows, and does it fit
// the lesson and the grade? Link checking cannot see that. Problems go to ke-hoach/sgk/anh-can-xem.md.
//   npx tsx scripts/sgk-image-check.mts [--fix] [folder…]   only pictures or captions that changed since their last check
// --fix writes the suggested caption into the lesson (it is looked at again next run). A picture that has to be replaced
// is left out of the published lesson by sgk-build.cjs --checked until the writer finds another one.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { getAiClient } from "../src/server/aiPool";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "sgk");
const STATE = path.join(ROOT, "ke-hoach", "sgk", "kiem-tra-anh.json");
const REPORT = path.join(ROOT, "ke-hoach", "sgk", "anh-can-xem.md");
const MODEL = "gemini-3.8-flash";
const PER_CALL = 2; // more at once and it starts to skim
const PER_RUN = 40; // keeps sgk-loop.sh responsive; the rest waits for the next run

type Seen = { id: string; caption: string; ok: boolean; seen: string; problem: string; fix: string };
const state: Record<string, Seen> = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, "utf8")) : {};
const names: Record<string, string> = Object.fromEntries(
  JSON.parse(fs.readFileSync(path.join(OUT, "index.json"), "utf8")).courses.flatMap((c: any) => Object.values<any>(c.terms).flat().map((x: any) => [x.id, `${c.name} ${c.grade} – ${x.label} ${x.title}`])),
);
const FIX = process.argv.includes("--fix");
const wanted = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const seenFile = path.join(ROOT, "ke-hoach", "sgk", "anh-da-xem.json");
const trusted: Record<string, 1> = fs.existsSync(seenFile) ? JSON.parse(fs.readFileSync(seenFile, "utf8")) : {}; // chosen by eye: "lesson|file|caption"
const current = new Set<string>();
const todo: { key: string; id: string; src: string; caption: string }[] = [];
for (const f of fs.readdirSync(OUT).filter((x) => x.endsWith(".json") && x !== "index.json")) {
  for (const [id, l] of Object.entries<any>(JSON.parse(fs.readFileSync(path.join(OUT, f), "utf8")).lessons)) {
    for (const im of l.images) {
      const key = crypto.createHash("sha1").update(id + im.src + im.caption).digest("hex").slice(0, 14);
      current.add(key);
      if (trusted[`${id}|${decodeURIComponent((im.page || "").split("File:")[1] || "").replace(/_/g, " ")}|${im.caption}`]) continue;
      if (!state[key] && (!wanted.length || wanted.includes(f.replace(".json", "")))) todo.push({ key, id, src: im.src, caption: im.caption });
    }
  }
}

async function picture(src: string) {
  const r = await fetch(src, { headers: { "User-Agent": "EducationApp/1.0" }, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`ảnh ${r.status}`);
  return { inlineData: { mimeType: (r.headers.get("content-type") || "image/jpeg").split(";")[0], data: Buffer.from(await r.arrayBuffer()).toString("base64") } };
}

async function look(batch: typeof todo) {
  const parts: any[] = [{ text: `Bạn là giáo viên THCS Việt Nam duyệt ảnh minh họa, rất kĩ. Với TỪNG ảnh làm đúng thứ tự:
1. seen: chỉ nhìn ảnh, chưa đọc chú thích: ghi hình gì, mọi con số, phân số, chữ cái, màu nổi bật.
2. claims: tách chú thích thành từng ý kiểm tra được (con số, tên điểm, màu, vị trí, số lượng, loại hình). Mỗi ý ghi "đúng", "sai" hoặc "không thấy trong ảnh" khi so với seen.
3. ok = false nếu: có ý "sai"; có số, điểm hay chi tiết chú thích bảo học sinh nhìn mà không thấy trong ảnh; ảnh không liên quan tới bài; ảnh cần kiến thức vượt hẳn lớp đó (ví dụ hệ trục tọa độ ở lớp 6); chữ quan trọng trong ảnh không đọc nổi; ảnh không phù hợp học sinh. Lời giải thích thêm không cần thấy trong ảnh. Ít chữ tiếng Anh vẫn ok.
4. fix: ảnh dùng được thì viết lại chú thích đúng với ảnh (tiếng Việt, 1–2 câu ngắn, giúp hiểu bài); phải đổi ảnh thì ghi "ĐỔI ẢNH: " và từ khóa tiếng Anh để tìm trên Wikimedia Commons.
Trả về JSON: {"items":[{"n":1,"seen":"…","claims":[["ý","đúng"]],"ok":true,"problem":"","fix":""}]}` }];
  for (const [i, t] of batch.entries()) parts.push({ text: `Ảnh ${i + 1}. Bài: ${names[t.id] || t.id}. Chú thích: ${t.caption}` }, await picture(t.src));
  const r = await getAiClient().models.generateContent({ model: MODEL, contents: [{ role: "user", parts }], config: { responseMimeType: "application/json", temperature: 0 } });
  for (const g of JSON.parse(String(r.text || "{}").replace(/^```(?:json)?|```$/g, "").trim()).items || []) {
    const t = batch[Number(g.n) - 1];
    if (t && typeof g.ok === "boolean") state[t.key] = { id: t.id, caption: t.caption, ok: g.ok, seen: String(g.seen || ""), problem: String(g.problem || ""), fix: String(g.fix || "") };
  }
}

console.log(`ảnh cần xem: ${todo.length}`);
todo.splice(PER_RUN);
let failed = 0;
for (let i = 0; i < todo.length && failed < 3; i += PER_CALL) {
  try {
    await look(todo.slice(i, i + PER_CALL));
    failed = 0;
    fs.writeFileSync(STATE, JSON.stringify(state, null, 1));
  } catch (e: any) {
    failed++;
    console.log("  lỗi:", String(e?.message || e).slice(0, 120));
    await new Promise((r) => setTimeout(r, 20_000));
  }
  await new Promise((r) => setTimeout(r, 2000));
}
const replace = (s: Seen) => /^ĐỔI ẢNH/i.test(s.fix) || s.fix.length < 12;
if (FIX) {
  let n = 0;
  for (const [k, s] of Object.entries(state)) {
    if (!current.has(k) || s.ok || replace(s)) continue;
    const file = path.join(ROOT, "ke-hoach", "sgk", "bai", s.id.replace(/-(?:lesson|unit|item|text)-.*$/, ""), `${s.id}.md`);
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, "utf8");
    const caption = s.fix.replace(/[\r\n|]+/g, " ").trim();
    if (!text.includes(`| ${s.caption}`) || caption === s.caption) continue;
    fs.writeFileSync(file, text.replace(`| ${s.caption}`, () => `| ${caption}`));
    n++;
  }
  console.log(`đã viết lại ${n} chú thích`);
}
const bad = Object.entries(state).filter(([k, s]) => current.has(k) && !s.ok).map(([, s]) => s);
fs.writeFileSync(REPORT, `# Ảnh cần xem lại

AI nhìn ảnh và thấy chú thích hoặc ảnh chưa khớp bài. Mở ảnh xem lại, đúng là sai thì sửa chú thích hoặc đổi ảnh trong file .md.

${bad.map((s) => `## ${s.id} – ${names[s.id] || ""}\n- Chú thích đang là: ${s.caption}\n- Thấy trong ảnh: ${s.seen}\n- Vấn đề: ${s.problem}\n- Gợi ý: ${s.fix}`).join("\n\n")}
`);
console.log(`đã xem ${[...current].filter((k) => state[k]).length}/${current.size} ảnh, ${bad.length} ảnh cần sửa → ke-hoach/sgk/anh-can-xem.md`);
process.exit(0);
