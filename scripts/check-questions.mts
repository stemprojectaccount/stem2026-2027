// Quét các ngân hàng câu hỏi offline. Lỗi chắc chắn → exit 1; cảnh báo mềm chỉ in ra.
// Chạy: npm run check:questions
import katex from "katex";
import { FALLBACK_QUESTIONS_BY_GRADE, generatedMathQuestions, validatePVMathQuestion } from "../src/lib/pixelVanguardQuestions";
import { THCS_KNOWLEDGE } from "../src/data/thcsKnowledge";
import { bankQuestions, GATE_SUBJECTS } from "../src/data/studyGateBank";
import { EXTRA_RAW } from "../src/data/studyGateBankExtra";
import { ENGLISH_UNITS, HISTORY_TOPICS } from "../src/data/gameCurriculum";
import { generatedQuestions } from "../src/games/shared/offlineGenerators";
import { EASY_LESSONS } from "../src/data/easyLessons";
import { SAMPLE_LESSONS, SAMPLE_QUIZ } from "../src/data";

const errors: string[] = [];
const warns: string[] = [];
let scanned = 0;
let formulas = 0;
let recomputed = 0;
const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);
const warn = (where: string, msg: string) => warns.push(`${where}: ${msg}`);

// Bỏ khối code markdown (``` và `...`) trước khi tìm công thức.
const stripCode = (s: string) => s.replace(/```[\s\S]*?```/g, " ").replace(/`[^`\n]*`/g, " ");

/** Các đoạn $$…$$ và $…$ (bỏ qua \$). */
function mathSegments(text: string): string[] {
  const out: string[] = [];
  const s = stripCode(text).replace(/\\\$/g, "  ");
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) out.push((m[1] ?? m[2]).trim());
  return out;
}
const withoutMath = (text: string) => stripCode(text).replace(/\\\$/g, " ").replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g, " ");

function checkText(where: string, text: string, opts: { vi?: boolean } = {}) {
  if (!text) return;
  const s = stripCode(text).replace(/\\\$/g, "");
  if (((s.match(/\$/g) || []).length) % 2 === 1) err(where, `số dấu $ lẻ (công thức không đóng): ${short(text)}`);
  for (const seg of mathSegments(text)) {
    formulas++;
    try {
      katex.renderToString(seg, {
        throwOnError: true,
        // chữ Việt có dấu trong công thức vẫn hiện nhưng sai phông: chỉ cảnh báo
        strict: (code: string) => (warn(where, `KaTeX (${code}) trong "$${short(seg)}$"`), "ignore"),
      });
    } catch (e: any) {
      err(where, `KaTeX lỗi trong "$${seg}$": ${String(e.message).split("\n")[0]}`);
    }
  }
  const plain = withoutMath(text);
  if (/\b[a-z]\^\d|\)\^\d|\d\^\d/.test(plain)) warn(where, `ký hiệu mũ viết thô ngoài $…$: ${short(plain)}`);
  if (/sqrt\(/i.test(plain)) warn(where, `sqrt( viết thô ngoài $…$: ${short(plain)}`);
  if (/\b\d+\s*\*\s*\d+\b|\b[a-z]\*[a-z0-9]\b/i.test(plain)) warn(where, `dùng * thay × ngoài $…$: ${short(plain)}`);
  if (opts.vi !== false && missingDiacritics(plain)) warn(where, `câu tiếng Việt có vẻ thiếu dấu: ${short(plain)}`);
}

const VI_MARK = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const UNACCENTED_VI = /\b(cua|duoc|khong|nhieu|bao nhieu|gia tri|ket qua|tinh|nao|dung|sai|bang|cac|nhung|trong|voi|mot|hai|ba)\b/gi;
/** Một câu không có dấu nào nhưng có ≥ 3 từ tiếng Việt viết không dấu. */
function missingDiacritics(s: string): boolean {
  if (VI_MARK.test(s)) {
    // câu có dấu nhưng lẫn từ không dấu chắc chắn sai
    return /\b(duoc|khong|nhieu|bao nhieu|gia tri|ket qua)\b/i.test(s);
  }
  return (s.match(UNACCENTED_VI) || []).length >= 3;
}
const short = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, 110);
const norm = (o: string) => String(o ?? "").replace(/\$/g, "").replace(/\s+/g, "").toLowerCase();

function checkOptions(where: string, options: string[], correctIndex: number) {
  if (options.some((o) => !String(o ?? "").trim())) err(where, "có lựa chọn rỗng");
  const keys = options.map(norm);
  if (new Set(keys).size !== keys.length) err(where, `lựa chọn trùng: ${JSON.stringify(options)}`);
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
    err(where, `đáp án đúng không nằm trong lựa chọn (index ${correctIndex})`);
    return;
  }
  const hits = keys.filter((k) => k === keys[correctIndex]).length;
  if (hits !== 1) err(where, `đáp án đúng xuất hiện ${hits} lần`);
}

/** Đổi biểu thức số LaTeX đơn giản sang JS; null nếu có gì khác số và + − × : ^ phân số. */
function toJs(latex: string): string | null {
  let s = latex
    .replace(/\\left|\\right/g, "")
    .replace(/\\[dt]?frac\{([^{}]+)\}\{([^{}]+)\}/g, "(($1)/($2))")
    .replace(/\\times|\\cdot|×|·/g, "*")
    .replace(/\\div|:/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/\^\{([^{}]+)\}/g, "^($1)")
    .replace(/\\,|\\ /g, "")
    .replace(/[{}]/g, "")
    .replace(/\[/g, "(").replace(/\]/g, ")");
  if (!/^[\d\s.+\-*/()^]+$/.test(s)) return null;
  if (!/[+\-*/^]/.test(s.replace(/^\s*-/, ""))) return null; // chỉ là một số
  return s.replace(/\^/g, "**");
}
function evalNum(latex: string): number | null {
  const js = toJs(latex);
  if (!js) return null;
  try {
    const v = Function(`"use strict";return (${js});`)();
    return typeof v === "number" && Number.isFinite(v) ? v : null;
  } catch {
    return null; // vd. -2**2 là lỗi cú pháp JS: bỏ qua
  }
}
function optionNumber(o: string): number | null {
  const t = o.trim().replace(/^\$(.*)\$$/, "$1").trim();
  if (/^-?\d+([.,]\d+)?$/.test(t.replace(/[−]/g, "-"))) return Number(t.replace(/[−]/g, "-").replace(",", "."));
  const m = t.match(/^(-?)\\[dt]?frac\{(-?\d+)\}\{(\d+)\}$/);
  if (m) return (m[1] ? -1 : 1) * Number(m[2]) / Number(m[3]);
  return null;
}
/** Câu "tính giá trị biểu thức số" có đúng một công thức: tính lại và so với đáp án. */
function recompute(where: string, question: string, answer: string) {
  if (!/giá trị|kết quả|tính|bằng|=\s*\?/i.test(question)) return;
  const segs = mathSegments(question);
  if (segs.length !== 1) return;
  const expr = segs[0].replace(/=\s*\??\s*$/, "").trim();
  if (expr.includes("=")) return;
  const want = evalNum(expr);
  const got = optionNumber(answer);
  if (want === null || got === null) return;
  recomputed++;
  if (Math.abs(want - got) > 1e-9 * Math.max(1, Math.abs(want))) err(where, `tính lại ${expr} = ${want}, đáp án ghi ${answer}`);
}

// Tự kiểm bộ tính lại (đề phòng regex hỏng làm script im lặng)
console.assert(evalNum("2^4 + 3^2") === 25, "evalNum lũy thừa");
console.assert(evalNum("\\frac{1}{2} + \\frac{1}{4}") === 0.75, "evalNum phân số");
console.assert(evalNum("12 : 4 \\times 3") === 9, "evalNum chia");
console.assert(evalNum("x + 1") === null, "evalNum chữ");
console.assert(optionNumber("$-\\frac{3}{4}$") === -0.75, "optionNumber");

// ---------- 1. Pixel Vanguard: ngân hàng cố định + tự sinh ----------
for (const g of [6, 7, 8, 9] as const) {
  const asked = new Set<string>();
  const sets: [string, any[]][] = [["FALLBACK", FALLBACK_QUESTIONS_BY_GRADE[g]], ["generatedMath", generatedMathQuestions(g, 200)]];
  for (const [src, list] of sets) {
    for (const q of list) {
      scanned++;
      const where = `${src} lớp ${g} ${q.id}`;
      if (!validatePVMathQuestion(q, g, src === "FALLBACK" ? asked : new Set())) err(where, "validatePVMathQuestion từ chối câu này");
      if (src === "FALLBACK") asked.add(q.id);
      checkText(where, q.question);
      q.options.forEach((o: string, i: number) => checkText(`${where} lựa chọn ${i}`, o));
      checkText(`${where} giải thích`, q.explanation);
      checkOptions(where, q.options, q.answerIndex);
      recompute(where, q.question, q.options[q.answerIndex] ?? "");
    }
  }
}

// ---------- 2. Kiến thức trợ lí offline ----------
THCS_KNOWLEDGE.forEach(([subject, , answer], i) => {
  scanned++;
  checkText(`THCS_KNOWLEDGE #${i} (${subject})`, answer, { vi: subject !== "Tiếng Anh" });
});

// ---------- 3. Khoá học tập (studyGateBank + Extra) ----------
for (const s of GATE_SUBJECTS) {
  if (s.id === "toan") continue; // = FALLBACK đã quét ở trên
  for (const q of bankQuestions(s.id)) {
    scanned++;
    const where = `studyGateBank ${q.id}`;
    const vi = s.id !== "tieng-anh";
    checkText(where, q.question, { vi });
    q.options.forEach((o, i) => checkText(`${where} lựa chọn ${i}`, o, { vi }));
    checkText(`${where} giải thích`, q.explanation);
    checkOptions(where, q.options, q.correctIndex);
  }
}
for (const [subject, list] of Object.entries(EXTRA_RAW)) {
  if (!GATE_SUBJECTS.some((s) => s.id === subject)) err(`EXTRA_RAW ${subject}`, "môn không có trong GATE_SUBJECTS (câu không bao giờ được dùng)");
  list.forEach(([question, correct, wrong], i) => {
    const where = `EXTRA_RAW ${subject} #${i}`;
    if (wrong.some((w) => norm(w) === norm(correct))) err(where, `đáp án đúng "${correct}" trùng một đáp án sai`);
    recompute(where, question, correct);
  });
}

// ---------- 4. Dữ liệu game: chủ đề + câu tự sinh offline ----------
for (const [name, map] of [["ENGLISH_UNITS", ENGLISH_UNITS], ["HISTORY_TOPICS", HISTORY_TOPICS]] as const) {
  const ids = new Set<string>();
  for (const [grade, topics] of Object.entries(map)) for (const t of topics) {
    scanned++;
    if (ids.has(t.id)) err(`${name} ${grade}`, `id chủ đề trùng ${t.id}`);
    ids.add(t.id);
    if (!t.label.trim()) err(`${name} ${grade} ${t.id}`, "nhãn rỗng");
    if (name === "HISTORY_TOPICS") checkText(`${name} ${t.id}`, t.label);
  }
}
for (const s of GATE_SUBJECTS) {
  if (s.id === "tieng-anh") continue; // cần từ điển public/dict (fetch) — không chạy được trong Node
  for (const grade of ["Lớp 6", "Lớp 7", "Lớp 8", "Lớp 9"]) for (const d of [1, 2, 3] as const) {
    for (const q of await generatedQuestions(s.id, grade, d, 60)) {
      scanned++;
      const where = `offlineGenerators ${s.id} ${grade} d${d} ${q.id}`;
      checkText(where, q.prompt);
      checkOptions(where, q.options, q.correctIndex);
      recompute(where, q.prompt, q.options[q.correctIndex] ?? "");
    }
  }
}

// ---------- 5. Bài mẫu ----------
for (const l of SAMPLE_LESSONS) {
  scanned++;
  const vi = !/Anh/i.test(l.bookName);
  checkText(`SAMPLE_LESSONS ${l.id}`, l.content, { vi });
  checkText(`SAMPLE_LESSONS ${l.id} ghi chú`, l.notes, { vi });
}
SAMPLE_QUIZ.forEach((q, i) => {
  scanned++;
  const where = `SAMPLE_QUIZ #${i}`;
  checkText(where, q.question);
  q.options.forEach((o, j) => checkText(`${where} lựa chọn ${j}`, o));
  checkOptions(where, q.options, q.correctIndex);
  recompute(where, q.question, q.options[q.correctIndex] ?? "");
});
for (const [id, e] of Object.entries(EASY_LESSONS)) {
  scanned++;
  checkText(`EASY_LESSONS ${id}`, e.easy);
  e.figures.forEach((f, i) => checkText(`EASY_LESSONS ${id} hình ảnh ${i}`, `${f.phrase} ${f.literal} ${f.figurative} ${f.why}`));
}

// ---------- Kết quả ----------
for (const w of new Set(warns)) console.log(`  cảnh báo  ${w}`);
for (const e of errors) console.log(`  LỖI      ${e}`);
console.log(`\nĐã quét ${scanned} mục (${formulas} công thức KaTeX, ${recomputed} câu tính lại): ${errors.length} lỗi chắc chắn, ${new Set(warns).size} cảnh báo mềm.`);
process.exit(errors.length ? 1 : 0);
