// Second opinion on the textbook lessons: another AI answers every question without seeing the key and reads the
// lesson for mistakes. Differences go to ke-hoach/sgk/can-xem-lai.md for a person (or the writer) to settle.
//   npx tsx scripts/sgk-check.mts [folder…]      only lessons that changed since their last check
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { getAiClient } from "../src/server/aiPool";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "sgk");
const STATE = path.join(ROOT, "ke-hoach", "sgk", "kiem-tra-cheo.json");
const REPORT = path.join(ROOT, "ke-hoach", "sgk", "can-xem-lai.md");
const MODEL = "gemini-3.8-flash";
const PER_CALL = 4;

type Result = { hash: string; wrong: { n: number; key: string; other: string; why: string }[]; notes: string[] };
const state: Record<string, Result> = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, "utf8")) : {};
const names: Record<string, string> = Object.fromEntries(
  JSON.parse(fs.readFileSync(path.join(OUT, "index.json"), "utf8")).courses.flatMap((c: any) => Object.values<any>(c.terms).flat().map((x: any) => [x.id, `${c.name} ${c.grade} – ${x.label} ${x.title}`])),
);
const hashOf = (l: any) => crypto.createHash("sha1").update(l.content + JSON.stringify(l.quiz)).digest("hex").slice(0, 12);
const L = "ABCD";

/** The quick pass answers many questions at once and slips now and then: solve a disputed one alone, step by step. */
async function solveAgain(q: any): Promise<{ answer: string; why: string }> {
  const prompt = `Giải câu trắc nghiệm THCS Việt Nam sau. Giải từng bước, xét từng phương án rồi mới chọn. Không có hoặc có hơn một phương án đúng thì trả "X".
${q.question}\n${q.options.map((o: string, k: number) => `${L[k]}. ${o}`).join("\n")}
Trả về JSON, viết phần giải trước: {"steps":"…","answer":"A"}`;
  const r = await getAiClient().models.generateContent({ model: MODEL, contents: prompt, config: { responseMimeType: "application/json", temperature: 0 } });
  const g = JSON.parse(String(r.text || "{}").replace(/^```(?:json)?|```$/g, "").trim());
  return { answer: String(g.answer || "").trim().toUpperCase(), why: String(g.steps || "") };
}

async function check(batch: [string, any][]) {
  const prompt = `Bạn là giáo viên THCS Việt Nam soát bài (Chương trình GDPT 2018). Với TỪNG bài dưới đây:
1. Tự giải từng câu hỏi trắc nghiệm, trả về chữ cái đúng. Nếu không có hoặc có hơn một phương án đúng thì trả "X". Câu nào khác thường thì ghi lý do ngắn.
2. Đọc phần bài giảng, chỉ nêu lỗi SAI KIẾN THỨC rõ ràng (số liệu, công thức, phép tính, ngữ pháp, sự kiện). Không góp ý văn phong, không nêu chỗ chỉ là giản lược. Không có lỗi thì mảng rỗng.
Trả về JSON: {"lessons":[{"id":"…","answers":["A","C","B","D"],"why":["","","",""],"errors":["…"]}]}

${batch.map(([id, l]) => `### id: ${id}\nBài: ${names[id] || id}\n${l.content}\n\nCâu hỏi:\n${l.quiz.map((q: any, i: number) => `${i + 1}. ${q.question}\n${q.options.map((o: string, k: number) => `${L[k]}. ${o}`).join("\n")}`).join("\n")}`).join("\n\n")}`;
  const r = await getAiClient().models.generateContent({ model: MODEL, contents: prompt, config: { responseMimeType: "application/json", temperature: 0 } });
  const got = JSON.parse(String(r.text || "{}").replace(/^```(?:json)?|```$/g, "").trim()).lessons || [];
  for (const [id, l] of batch) {
    const g = got.find((x: any) => x.id === id);
    if (!g || !Array.isArray(g.answers)) continue; // not answered: stays unchecked and is asked again next run
    const wrong: Result["wrong"] = [];
    for (const [i, q] of l.quiz.entries()) {
      const key = L[q.correctIndex];
      if (!g.answers[i] || g.answers[i] === key) continue;
      const again = await solveAgain(q);
      if (again.answer !== key) wrong.push({ n: i + 1, key, other: again.answer || String(g.answers[i]), why: (again.why || String(g.why?.[i] || "")).slice(0, 400) });
    }
    state[id] = {
      hash: hashOf(l),
      wrong,
      notes: (g.errors || []).map(String).filter(Boolean),
    };
  }
}

const wanted = process.argv.slice(2);
const todo: [string, any][] = [];
for (const f of fs.readdirSync(OUT).filter((x) => x.endsWith(".json") && x !== "index.json" && (!wanted.length || wanted.includes(x.replace(".json", ""))))) {
  for (const [id, l] of Object.entries<any>(JSON.parse(fs.readFileSync(path.join(OUT, f), "utf8")).lessons)) if (state[id]?.hash !== hashOf(l)) todo.push([id, l]);
}
console.log(`cần kiểm tra chéo: ${todo.length} bài`);
let failed = 0;
for (let i = 0; i < todo.length && failed < 3; i += PER_CALL) {
  try {
    await check(todo.slice(i, i + PER_CALL));
    failed = 0;
    fs.writeFileSync(STATE, JSON.stringify(state, null, 1));
  } catch (e: any) {
    failed++;
    console.log("  lỗi:", String(e?.message || e).slice(0, 120));
    await new Promise((r) => setTimeout(r, 30_000)); // usually the free per-minute limit
  }
  await new Promise((r) => setTimeout(r, 4000));
}
const bad = Object.entries(state).filter(([, r]) => r.wrong.length || r.notes.length);
fs.writeFileSync(REPORT, `# Bài cần xem lại (kiểm tra chéo bằng AI thứ hai)

Đây là chỗ hai AI **không thống nhất**, chưa chắc bài sai. Người soạn giải lại, sai thì sửa file .md, đúng thì để nguyên. Thầy cô bộ môn là người quyết định cuối.

Đã kiểm tra ${Object.keys(state).length} bài, ${bad.length} bài có chỗ cần xem.

${bad.map(([id, r]) => `## ${id} – ${names[id] || ""}\n${[...r.wrong.map((w) => `- Câu ${w.n}: đáp án đang là **${w.key}**, AI thứ hai chọn **${w.other}**. ${w.why}`), ...r.notes.map((n) => `- Nội dung: ${n}`)].join("\n")}`).join("\n\n")}
`);
console.log(`đã kiểm tra ${Object.keys(state).length} bài, ${bad.length} bài cần xem lại → ke-hoach/sgk/can-xem-lai.md`);
process.exit(0);
