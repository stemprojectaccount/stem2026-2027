// Offline question generators: plenty of different questions when the AI is unavailable, so games
// do not keep repeating the same small bank.
//   toán            → mental-math generator (endless, by grade)
//   tiếng Anh       → Global Success unit words + offline English–Vietnamese dictionary (both directions)
//   lịch sử & địa lí → history/geography place clues (Bản Đồ Sử – Địa data)
//   other subjects  → term ↔ definition pairs (both directions)
import type { Difficulty, GameQuestion, GameSubject } from "./questionEngine";
import { mentalMathQuestion } from "../math-sprint/mentalMath";
import { termPairs } from "../word-match/termBank";
import { TEXTBOOK_WORDS } from "../../data/textbookWords";
import { cluesForGrade, dist, PLACES, placeXY } from "../history-map/places";

const gradeNum = (g: string) => Number(String(g).replace(/\D/g, "")) || 6;

export function shuffled<T>(a: T[], rnd: () => number = Math.random): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** "Quả táo, quả táo tây" → short option text. */
export const shortMeaning = (m: string) =>
  m
    .split(/[;(]/)[0]
    .split(/,\s/)
    .slice(0, 2)
    .join(", ")
    .replace(/[.,:]+$/, "")
    .trim()
    .slice(0, 44);

// ---------- English vocabulary ----------
export interface VocabItem {
  word: string;
  meaning: string; // short Vietnamese meaning
  pos?: string;
  unitId: string;
}

const vocabCache = new Map<string, Promise<VocabItem[]>>();
/** Unit words of a grade (or one unit) with their Vietnamese meaning from the offline dictionary. */
export function vocabItems(grade: string, unitId?: string): Promise<VocabItem[]> {
  const key = `${grade}|${unitId || "all"}`;
  let p = vocabCache.get(key);
  if (!p) {
    p = (async () => {
      const { offlineEnVi } = await import("../../features/dictionary/offlineDict");
      const words = TEXTBOOK_WORDS.filter((w) => w.grade === grade && (!unitId || unitId === "all" || w.unitId === unitId));
      const out: VocabItem[] = [];
      for (const w of words) {
        const rec = await offlineEnVi(w.word);
        const first = rec?.p[0];
        const meaning = first ? shortMeaning(first[2][0] || "") : "";
        if (meaning) out.push({ word: w.word, meaning, pos: first?.[1], unitId: w.unitId });
      }
      return out;
    })();
    p.catch(() => vocabCache.delete(key));
    vocabCache.set(key, p);
  }
  return p;
}

function hasUniqueNonEmptyOptions(options: string[]): boolean {
  if (options.length < 4) return false;
  const trimmed = options.map((o) => o.trim());
  if (trimmed.some((o) => o.length === 0)) return false;
  return new Set(trimmed).size === trimmed.length;
}

function vocabQuestion(item: VocabItem, pool: VocabItem[], grade: string, difficulty: Difficulty, reverse: boolean, rnd: () => number): GameQuestion | null {
  const candidates = pool.filter((o) => o.word !== item.word && o.meaning.toLowerCase() !== item.meaning.toLowerCase());
  const samePos = item.pos ? candidates.filter((o) => o.pos === item.pos) : [];
  const ordered = difficulty >= 2 && samePos.length >= 3
    ? [...shuffled(samePos, rnd), ...shuffled(candidates.filter((o) => o.pos !== item.pos), rnd)]
    : shuffled(candidates, rnd);
  if (ordered.length < 3) return null;
  if (reverse) {
    const uniqWords = [...new Set(ordered.map((o) => o.word.trim()).filter((w) => w && w !== item.word.trim()))].slice(0, 3);
    const options = shuffled([item.word.trim(), ...uniqWords], rnd);
    if (!hasUniqueNonEmptyOptions(options)) return null;
    return {
      id: `gen-vi-${item.word}`,
      subject: "tieng-anh",
      grade,
      topic: "Từ vựng (Việt → Anh)",
      difficulty,
      prompt: `Từ tiếng Anh nào có nghĩa là "${item.meaning}"?`,
      options,
      correctIndex: options.indexOf(item.word.trim()),
      explanation: `${item.word} = ${item.meaning}${item.pos ? ` (${item.pos.toLowerCase()})` : ""}.`,
      source: "bank",
    };
  }
  const uniqMeanings = [...new Set(ordered.map((o) => o.meaning.trim()).filter((m) => m && m !== item.meaning.trim()))].slice(0, 3);
  const options = shuffled([item.meaning.trim(), ...uniqMeanings], rnd);
  if (!hasUniqueNonEmptyOptions(options)) return null;
  return {
    id: `gen-en-${item.word}`,
    subject: "tieng-anh",
    grade,
    topic: "Từ vựng (Anh → Việt)",
    difficulty,
    prompt: `"${item.word}" nghĩa là gì?`,
    options,
    correctIndex: options.indexOf(item.meaning.trim()),
    explanation: `${item.word} = ${item.meaning}.`,
    source: "bank",
  };
}

// ---------- history & geography ----------
function placeQuestions(grade: string, difficulty: Difficulty, rnd: () => number): GameQuestion[] {
  // Keep Hard (3) strictly on level-3 analytical items from CURRICULUM_BANK
  if (difficulty === 3) return [];
  const g = gradeNum(grade);
  const strictClues = cluesForGrade(g, true);
  // Prioritize own grade first; split Easy (1) vs Medium (2) cleanly with distinct clue sets / phrasing
  const sorted = [
    ...shuffled(strictClues.filter((c) => c.clue.grade === g), rnd),
    ...shuffled(strictClues.filter((c) => c.clue.grade < g), rnd),
  ];
  const filtered = sorted.filter((ref, idx) => (difficulty === 1 ? idx % 2 === 0 : idx % 2 === 1));
  const out: GameQuestion[] = [];
  for (const ref of filtered) {
    const here = placeXY(ref.place);
    const others = shuffled(PLACES.filter((p) => p.id !== ref.place.id && dist(placeXY(p), here) > 8), rnd).slice(0, 3);
    const options = shuffled([ref.place.name.trim(), ...others.map((p) => p.name.trim())], rnd);
    if (!hasUniqueNonEmptyOptions(options)) continue;
    const prompt = difficulty === 1
      ? `${ref.clue.text}. Địa danh nào được nhắc tới?`
      : `${ref.clue.text}. Sự kiện hoặc đặc điểm này gắn với địa danh nào trên bản đồ?`;
    out.push({
      id: `gen-place-d${difficulty}-${ref.key}`,
      subject: "lich-su-dia-ly" as GameSubject,
      grade,
      topic: `${ref.clue.topic} · Lớp ${ref.clue.grade}`,
      difficulty,
      prompt,
      options,
      correctIndex: options.indexOf(ref.place.name.trim()),
      explanation: ref.clue.explain,
      source: "bank" as const,
    });
  }
  return out;
}

// ---------- terms ----------
function termQuestions(subject: GameSubject, grade: string, difficulty: Difficulty, rnd: () => number): GameQuestion[] {
  // Keep Hard (3) strictly on level-3 application/analysis items from CURRICULUM_BANK
  if (difficulty === 3) return [];
  const pairs = termPairs(subject, grade);
  if (pairs.length < 4) return [];
  const out: GameQuestion[] = [];
  for (const [term, def, expl] of pairs) {
    const tClean = term.trim();
    const dClean = def.trim();
    const others = shuffled(pairs.filter(([t, d]) => t.trim() !== tClean && d.trim() !== dClean), rnd).slice(0, 3);
    if (others.length < 3) continue;
    if (difficulty === 1) {
      // Recognition: term → definition
      const o2 = shuffled([dClean, ...others.map(([, d]) => d.trim())], rnd);
      if (!hasUniqueNonEmptyOptions(o2)) continue;
      out.push({
        id: `gen-def-${subject}-${tClean}`,
        subject,
        grade,
        topic: "Thuật ngữ (Nhận biết)",
        difficulty,
        prompt: `"${tClean}" là gì?`,
        options: o2,
        correctIndex: o2.indexOf(dClean),
        explanation: `${tClean}: ${dClean}.${expl ? ` ${expl}` : ""}`,
        source: "bank",
      });
    } else if (difficulty === 2) {
      // Recall: definition → term
      const o1 = shuffled([tClean, ...others.map(([t]) => t.trim())], rnd);
      if (!hasUniqueNonEmptyOptions(o1)) continue;
      out.push({
        id: `gen-term-${subject}-${tClean}`,
        subject,
        grade,
        topic: "Thuật ngữ (Thông hiểu)",
        difficulty,
        prompt: `${dClean}. Đó là khái niệm nào?`,
        options: o1,
        correctIndex: o1.indexOf(tClean),
        explanation: `${tClean}: ${dClean}.${expl ? ` ${expl}` : ""}`,
        source: "bank",
      });
    }
  }
  return out;
}

/**
 * A batch of generated questions for a subject (different every call for maths; grade- and
 * difficulty-separated sets for the other subjects so Dễ / Trung bình / Khó never blur together).
 */
export async function generatedQuestions(subject: GameSubject, grade: string, difficulty: Difficulty, count = 60, rnd: () => number = Math.random): Promise<GameQuestion[]> {
  if (subject === "toan") {
    const seen = new Set<string>();
    const out: GameQuestion[] = [];
    for (let i = 0; i < count * 3 && out.length < count; i++) {
      const q = mentalMathQuestion(grade, difficulty, rnd);
      if (seen.has(q.prompt)) continue;
      seen.add(q.prompt);
      out.push({ ...q, id: `gen-math-${i}-${q.id}` });
    }
    return out;
  }
  if (subject === "tieng-anh") {
    // Hard (3) stays strictly on level-3 grammar/transformation/error questions from CURRICULUM_BANK
    if (difficulty === 3) return [];
    const pool = await vocabItems(grade).catch(() => [] as VocabItem[]);
    const out: GameQuestion[] = [];
    const reverse = difficulty === 2;
    for (const it of shuffled(pool, rnd).slice(0, count)) {
      const q = vocabQuestion(it, pool, grade, difficulty, reverse, rnd);
      if (q) out.push(q);
    }
    return out;
  }
  if (subject === "lich-su-dia-ly") {
    if (difficulty === 3) return [];
    return shuffled(placeQuestions(grade, difficulty, rnd), rnd)
      .concat(shuffled(termQuestions(subject, grade, difficulty, rnd), rnd))
      .slice(0, count);
  }
  if (subject === "wordbook") return [];
  return shuffled(termQuestions(subject, grade, difficulty, rnd), rnd).slice(0, count);
}

export { vocabQuestion };
