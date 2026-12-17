// "Tạo bài học" helpers (user, 11/12: asking for "bài 7 hằng đẳng thức" opened an empty draft while the library
// already had "Bảy hằng đẳng thức đáng nhớ", because the AI call failed and the fallback was an empty frame).
//  1. findExistingLesson: the library already has this topic → open that lesson instead of making a new one.
//  2. offlineLessonContent: AI unavailable → write the lesson from the on-device knowledge (THCS_KNOWLEDGE,
//     formula book, question banks, sample lessons) instead of an empty frame.
import { THCS_KNOWLEDGE } from "../data/thcsKnowledge";
import { fold, searchKnowledge } from "./localMind";
import type { Lesson } from "../types";
import type { SgkCourse, SgkItem } from "./sgk";

const NUM_WORD: Record<string, string> = { "1": "mot", "2": "hai", "3": "ba", "4": "bon", "5": "nam", "6": "sau", "7": "bay", "8": "tam", "9": "chin", "10": "muoi" };
// words that say "a lesson about…" but not which topic
const STOP = new Set(
  "bai hoc on tap ve cua cac nhung va la gi hay cho em minh toi muon tao giup tim hieu kien thuc sach sgk mon phan chu de noi dung trong voi mot the nao dang nho".split(" "),
);

function topicTokens(s: string): string[] {
  const t = fold(s)
    .replace(/\blop\s*\d+\b/g, " ")
    .replace(/\b(tap|hoc ki|hoc ky|hk)\s*\d+\b/g, " ")
    .replace(/\b\d+\b/g, (d) => NUM_WORD[d] || d);
  return [...new Set(t.split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)))];
}

/** The library lesson whose title/topic covers the request, e.g. "7 hằng đẳng thức" → "Bảy hằng đẳng thức đáng nhớ". */
export function findExistingLesson(request: string, lessons: Lesson[]): Lesson | null {
  const q = topicTokens(request);
  if (!q.length) return null;
  let best: { lesson: Lesson; cover: number } | null = null;
  for (const l of lessons) {
    const words = new Set(topicTokens(`${l.title} ${l.topic || ""}`));
    const hit = q.filter((w) => words.has(w)).length;
    const cover = hit / q.length;
    if (hit >= Math.min(2, q.length) && (!best || cover > best.cover)) best = { lesson: l, cover };
  }
  // nearly every topic word must be in the lesson's name: "thế chiến thứ hai" must not open "…thứ nhất"
  return best && best.cover >= 0.9 ? best.lesson : null;
}

/** The textbook lesson named in the request, in the chosen grade first: "số nguyên tố" → Toán 6, Bài 10. */
export function findSgkLesson(request: string, grade: string, courses: SgkCourse[]): SgkItem | null {
  const q = topicTokens(request);
  if (!q.length) return null;
  const wanted = Number(/\d/.exec(grade)?.[0]);
  let best: { item: SgkItem; score: number } | null = null;
  for (const c of courses) for (const item of Object.values(c.terms).flat()) {
    const words = topicTokens(item.title);
    const hit = q.filter((w) => words.includes(w)).length;
    if (hit < Math.min(2, q.length) || hit / q.length < 0.9) continue;
    // closest name wins (fewest extra words); the student's own grade counts most
    const score = hit / Math.max(words.length, 1) + (c.grade === wanted ? 1 : 0);
    if (score >= 0.5 && (!best || score > best.score)) best = { item, score };
  }
  return best?.item ?? null;
}

/** Markdown lesson built from what the device knows about the topic; null when it knows nothing about it. */
export function offlineLessonContent(request: string): string | null {
  const q = topicTokens(request);
  if (!q.length) return null;
  // textbook facts whose "ask" words cover the request
  const facts = THCS_KNOWLEDGE.map(([subject, ask, answer]) => {
    const words = new Set(topicTokens(ask));
    return { subject, answer, cover: q.filter((w) => words.has(w)).length / q.length };
  })
    .filter((f) => f.cover >= 0.6)
    .sort((a, b) => b.cover - a.cover)
    .slice(0, 3);
  const parts = facts.map((f) => f.answer);
  // the wider index (formula book, sample lessons, question banks) for one more relevant piece
  const hit = searchKnowledge(request);
  if (hit && hit.coverage >= 0.7 && !parts.some((p) => p.slice(0, 60) === hit.doc.answer.slice(0, 60))) parts.push(hit.doc.answer);
  if (!parts.length) return null;

  const title = request.trim().replace(/^\s*(bài|bai)\s*(học)?\s*:?\s*/i, "");
  return `# ${title}

> Bài được soạn từ kho kiến thức SmartStudy trên máy (dùng được cả khi không có mạng). Khi có mạng, bạn có thể tạo lại để AI soạn bài đầy đủ hơn.

## 1. Mục tiêu
- Nhớ và hiểu kiến thức trọng tâm của chủ đề "${title}".
- Vận dụng vào ví dụ và bài tập cơ bản.

## 2. Kiến thức trọng tâm
${parts.join("\n\n")}

## 3. Tự kiểm tra
- Hãy viết lại phần kiến thức trọng tâm ở trên mà không nhìn bài.
- Tự đặt một ví dụ và giải bằng kiến thức vừa học.
- Kiến thức này liên quan đến bài nào bạn đã học?

## 4. Tóm tắt
- Ghi lại 3 ý quan trọng nhất bằng lời của bạn vào phần Ghi chú.`;
}
