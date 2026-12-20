// Offline questions for the study lock and learning games. Used when AI is unreachable
// (no internet / no credits) and mixed with AI questions when online.
// Strictly separated by grade (Lớp 6–9) and cognitive difficulty (1 = Dễ, 2 = Trung bình, 3 = Khó).
// LƯU Ý: Cần giáo viên bộ môn kiểm tra định kì.
import { FALLBACK_QUESTIONS_BY_GRADE } from "../lib/pixelVanguardQuestions";
import { CURRICULUM_BANK, type TaggedBankItem } from "./curriculumQuestionBank";
import { EXTRA_RAW } from "./studyGateBankExtra";

export interface GateQuestion {
  id: string;
  subject: string;
  grade?: 6 | 7 | 8 | 9;
  difficulty?: 1 | 2 | 3;
  topic?: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const GATE_SUBJECTS = [
  { id: "toan", label: "Toán", emoji: "📐" },
  { id: "ngu-van", label: "Ngữ văn", emoji: "📖" },
  { id: "tieng-anh", label: "Tiếng Anh", emoji: "🔤" },
  { id: "khtn", label: "Khoa học tự nhiên", emoji: "🔬" },
  { id: "lich-su-dia-ly", label: "Lịch sử và Địa lí", emoji: "🌏" },
  { id: "tin-hoc", label: "Tin học", emoji: "💻" },
  { id: "gdcd", label: "GDCD", emoji: "🤝" },
] as const;

type Raw = [question: string, correct: string, wrong: [string, string, string], explanation: string];

const MATH: GateQuestion[] = Object.values(FALLBACK_QUESTIONS_BY_GRADE)
  .flat()
  .filter((q) => q.type === "mcq")
  .map((q) => ({
    id: `bank-${q.id}`,
    subject: "toan",
    grade: q.grade,
    difficulty: q.difficulty,
    topic: q.topic,
    question: q.question,
    options: [...q.options],
    correctIndex: q.answerIndex,
    explanation: q.explanation,
  }));

function shuffleArr<T>(a: T[]): T[] {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Strict case-sensitive validation so symbols like Ca/CA or AA/Aa remain distinct. */
export function isValidGateQuestion(q: GateQuestion | null | undefined): q is GateQuestion {
  if (!q || typeof q.question !== "string" || q.question.trim().length < 4) return false;
  if (!Array.isArray(q.options) || q.options.length < 2) return false;
  const trimmed = q.options.map((o) => String(o ?? "").trim());
  if (trimmed.some((o) => o.length === 0)) return false;
  if (new Set(trimmed).size !== trimmed.length) return false;
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= trimmed.length) return false;
  return true;
}

function toGateFromTagged(subject: string, item: TaggedBankItem, idx: number): GateQuestion | null {
  const options = shuffleArr([item.correct, ...item.wrong]);
  const q: GateQuestion = {
    id: `bank-${subject}-g${item.grade}-d${item.difficulty}-${idx}`,
    subject,
    grade: item.grade,
    difficulty: item.difficulty,
    topic: item.topic,
    question: item.question,
    options,
    correctIndex: options.indexOf(item.correct),
    explanation: item.explanation,
  };
  return isValidGateQuestion(q) ? q : null;
}

function toGateFromLegacyRaw(subject: string, raw: Raw, idx: number): GateQuestion | null {
  const [question, correct, wrong, explanation] = raw;
  const options = shuffleArr([correct, ...wrong]);
  const q: GateQuestion = {
    id: `bank-${subject}-legacy-${idx}`,
    subject,
    question,
    options,
    correctIndex: options.indexOf(correct),
    explanation,
  };
  return isValidGateQuestion(q) ? q : null;
}

function parseGradeNumber(grade?: string | number): 6 | 7 | 8 | 9 | null {
  if (grade === undefined || grade === null) return null;
  const n = Number(String(grade).replace(/\D/g, ""));
  if (n === 6 || n === 7 || n === 8 || n === 9) return n;
  return null;
}

/**
 * Returns curriculum-aligned offline questions for a subject.
 * - When `grade` (6–9) is given, NEVER leaks questions from higher grades.
 * - When `difficulty` (1–3) is given, strictly selects matching difficulty items first so
 *   Dễ (1) and Khó (3) have distinct cognitive demand.
 */
export function bankQuestions(
  subject: string,
  grade?: string | number,
  difficulty?: 1 | 2 | 3
): GateQuestion[] {
  const gradeNum = parseGradeNumber(grade);

  if (subject === "toan") {
    const byGrade = gradeNum ? MATH.filter((q) => q.grade === gradeNum) : MATH;
    const pool = byGrade.length > 0 ? byGrade : MATH;
    if (difficulty) {
      const exact = pool.filter((q) => q.difficulty === difficulty);
      if (exact.length > 0) return exact.filter(isValidGateQuestion);
    }
    return pool.filter(isValidGateQuestion);
  }

  const structured = CURRICULUM_BANK[subject] || CURRICULUM_BANK["khtn"];
  if (structured && structured.length > 0) {
    // Strictly keep questions of the requested grade when specified (never borrow higher grades)
    const gradeMatched = gradeNum
      ? structured.filter((item) => item.grade === gradeNum)
      : structured;
    const basePool = gradeMatched.length > 0 ? gradeMatched : structured;

    const diffMatched = difficulty
      ? basePool.filter((item) => item.difficulty === difficulty)
      : basePool;
    const chosen = diffMatched.length > 0 ? diffMatched : basePool;

    return chosen
      .map((item, idx) => toGateFromTagged(subject, item, idx))
      .filter((q): q is GateQuestion => q !== null);
  }

  const legacy = EXTRA_RAW[subject] || EXTRA_RAW["khtn"] || [];
  return legacy
    .map((item, idx) => toGateFromLegacyRaw(subject, item, idx))
    .filter((q): q is GateQuestion => q !== null);
}
