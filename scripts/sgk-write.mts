// Writes short, basic-level lessons for the textbook items nobody has written yet, with the free Gemini keys.
//   npx tsx scripts/sgk-write.mts [--only gdcd,tin,anh,sudia,van] [--limit 3]
// They carry "nguon: gemini": sgk-build.cjs --checked holds one back when the second look (sgk-check.mts) doubts its
// answers or its facts, so only lessons without a remark reach students.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { getAiClient } from "../src/server/aiPool";

const { readLesson } = createRequire(import.meta.url)("./sgk-build.cjs");
const ROOT = process.cwd(), SGK = path.join(ROOT, "ke-hoach", "sgk");
const MODEL = "gemini-3.8-flash";
const arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const ORDER = arg("--only", "gdcd,tin,anh,sudia,van").split(",");
let left = Number(arg("--limit", "9999"));
const json = (f: string, d: any) => { try { return JSON.parse(fs.readFileSync(path.join(SGK, f), "utf8")); } catch { return d; } };
const LIST: any[] = json("danh-sach-bai.json", []);
const file = (x: any) => path.join(SGK, "bai", x.thuMuc, `${x.id}.md`);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const log = (...a: any[]) => console.log(new Date().toTimeString().slice(0, 8), ...a);

const VIDEOS = json("video-theo-sach.json", {}), WAITING = json("video-cho.json", {});
const STOP = new Set("bai giang giai ket noi tri thuc lop sach va cua cac mot so trong voi kntt ls dl phan tiet hoc ki tap giao duc cong dan khtn ngu van toan tin".split(" "));
const words = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
/** A video whose title carries nearly every word of the lesson's name. Names shared by many lessons are skipped. */
function video(x: any): string[] {
  if (WAITING[x.id]?.length) return WAITING[x.id].slice(0, 2);
  if (LIST.filter((y) => y.thuMuc.split("-")[1] === x.thuMuc.split("-")[1] && y.mon === x.mon && y.ten === x.ten).length > 1) return [];
  const t = [...new Set(words(x.ten.replace(/\(.*?\)/g, " ")))], k = x.thuMuc.split("-").slice(0, 2).join("-");
  if (t.length < 2) return [];
  return [k, `${k}b`].flatMap((q) => VIDEOS[q] || []).filter((v: string) => !/chân trời|cánh diều/i.test(v)).map((v: string) => { const w = new Set(words(v.slice(14))); return { v, s: t.filter((y) => w.has(y)).length / t.length }; }).filter((o) => o.s >= 0.8).sort((a, b) => b.s - a.s).slice(0, 1).map((o) => `${o.v.slice(0, 11)} | Bài giảng cùng bài trên YouTube.`);
}

const RULES = `Bạn là giáo viên THCS Việt Nam giỏi, soạn bài học NGẮN, mức cơ bản, cho app SmartStudy. Theo đúng bài đó trong SGK Kết nối tri thức với cuộc sống (Tiếng Anh: Global Success) và Chương trình GDPT 2018.
QUY TẮC
- Đúng kiến thức là quan trọng nhất. Điều gì không chắc (năm, số liệu, tên người, chi tiết tác phẩm) thì KHÔNG ghi. Từ 1/7/2025 Việt Nam có 34 tỉnh, thành phố, không còn cấp huyện. Hoàng Sa, Trường Sa thuộc Việt Nam.
- Tự viết bằng lời của mình. Không chép SGK. Tác phẩm văn học: kể lại, phân tích, không trích nguyên văn thơ hay đoạn văn.
- Phần trước "## Câu hỏi" dài 260–340 chữ. Câu ngắn, từ dễ, xưng "em". Không hô hào, không biểu tượng cảm xúc, không dùng gạch ngang dài để ngắt câu.
- Đúng 4 câu hỏi, mỗi câu 4 phương án khác nhau, dài tương đương, CHỈ MỘT đáp án đúng. Viết xong câu hỏi và 4 phương án thì GIẢI câu đó, xem phương án nào đúng, rồi mới ghi đúng chữ cái của phương án ấy. Không gán sẵn chữ cái A, B, C, D theo thứ tự câu. Giải thích phải khớp với phương án đã ghi. Toán, KHTN: tự tính lại mọi con số, công thức để trong $…$, 2 ví dụ ngắn.
- Tiếng Anh: giải thích bằng tiếng Việt; bảng 8 từ vựng (từ, phiên âm IPA, nghĩa), ngữ pháp và phát âm của unit, ví dụ và câu hỏi bằng tiếng Anh.
- "Thực hành tiếng Việt": dạy đúng đơn vị kiến thức tiếng Việt của phần đó. Bài mở đầu chủ đề: nêu chủ đề và tri thức ngữ văn. Viết, nói và nghe: các bước, dàn ý, một đoạn mẫu ngắn tự viết.
TRẢ VỀ đúng mẫu văn bản này, không thêm gì khác:
TIM: hai cụm từ tiếng Anh ngắn để tìm ảnh minh hoạ, cách nhau bằng dấu chấm phẩy
## Mục tiêu
- …
- …

## Kiến thức cần nhớ
(một câu tình huống gần gũi, rồi các ý chính bằng gạch đầu dòng hoặc bảng nhỏ)

## Ví dụ
**Ví dụ 1.** …
Bước 1. …

## Dễ nhầm
- …

## Tóm tắt
- …

## Câu hỏi
1. …?
A. …
B. …
C. …
D. …
Đáp án: B
Giải thích: …

2. …`;

async function ask(prompt: string) {
  const r = await getAiClient().models.generateContent({ model: MODEL, contents: prompt, config: { temperature: 0.3 } });
  return String(r.text || "").replace(/^```\w*\n?|```\s*$/g, "").replace(/\r\n/g, "\n").trim();
}
function toFile(x: any, out: string) {
  const hint = /^TIM:\s*(.+)$/m.exec(out)?.[1]?.trim() || "", at = out.indexOf("## Mục tiêu");
  const vids = video(x);
  return `---\nid: ${x.id}\ntitle: ${x.ten}\nnguon: gemini\n${hint ? `timanh: ${hint}\n` : ""}images:\nvideos:\n${vids.map((v) => `  - ${v}\n`).join("")}---\n${out.slice(Math.max(at, 0)).trim()}\n`;
}
async function write(x: any) {
  const around = LIST.filter((y) => y.thuMuc === x.thuMuc && y.chuong === x.chuong).map((y) => `${y.id === x.id ? "→ " : ""}${y.nhan ? y.nhan + ": " : ""}${y.ten}`).slice(0, 14).join("\n");
  const task = `${RULES}\n\nBÀI CẦN SOẠN: ${x.mon} ${x.lop}, học kì ${x.hocKy}. ${x.nhan ? x.nhan + ": " : ""}${x.ten}\nThuộc: ${x.chuong || "không chia chương"} (SGK trang ${x.trang}).\nCác mục cùng phần (mũi tên là bài cần soạn):\n${around}`;
  let out = await ask(task), text = toFile(x, out), r = readLesson(text, x.id);
  if (r.errors.length) { out = await ask(`${task}\n\nBản trước sai mẫu: ${r.errors.join("; ")}. Viết lại cả bài đúng mẫu.`); text = toFile(x, out); r = readLesson(text, x.id); }
  if (r.errors.length) throw new Error(r.errors.join("; "));
  if (fs.existsSync(file(x))) return; // someone else finished it meanwhile
  fs.mkdirSync(path.dirname(file(x)), { recursive: true });
  fs.writeFileSync(file(x), text);
}

const taken = new Set<string>(), tries: Record<string, number> = {};
let done = 0, bad = 0;
function next() {
  for (const m of ORDER) { const x = LIST.find((y) => y.thuMuc.startsWith(m + "-") && !taken.has(y.id) && !fs.existsSync(file(y))); if (x) { taken.add(x.id); return x; } }
  return null;
}
await Promise.all([0, 1, 2].map(async (k) => {
  await sleep(k * 3000);
  for (let x; left > 0 && (x = next()); ) {
    left--;
    try { await write(x); done++; bad = 0; if (done % 5 === 0 || done < 4) log(`đã viết ${done} bài, mới nhất ${x.id}`); }
    catch (e: any) {
      bad++; tries[x.id] = (tries[x.id] || 0) + 1; log("lỗi", x.id, String(e?.message || e).slice(0, 110));
      if (tries[x.id] < 3) { taken.delete(x.id); left++; }
      await sleep(bad > 9 ? 600_000 : 15_000);
    }
    await sleep(1500);
  }
}));
log(`XONG: viết ${done} bài`);
process.exit(0);
