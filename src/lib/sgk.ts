// Textbook lessons (both semesters, 7 subjects, grades 6–9). Files: public/sgk/index.json (names only) and one file
// per book and semester, loaded when a student opens a lesson from it. Made by scripts/sgk-build.cjs.
// Only lessons the student opens join their own lesson list, so 1,000 lessons never sit in localStorage (≈5 MB limit).
import type { Lesson, LessonAudio, LessonImage, LessonVideo, Question } from "../types";

export interface SgkItem { id: string; label: string; title: string; group: string; i?: number; v?: number }
export interface SgkCourse {
  id: string; // "toan-8"
  subject: string; // SUBJECT_DEFINITIONS id
  name: string;
  grade: number;
  series: string;
  terms: Record<string, SgkItem[]>; // "1" | "2"
}
interface SgkBody { content: string; quiz: Question[]; images: LessonImage[]; videos: LessonVideo[]; audio?: LessonAudio[] }

/** Textbook lesson ids look like "toan-8-1-lesson-3"; ids of other lessons start with lib-, lesson-, sample… */
export const isSgkId = (id: string) => /^(toan|van|anh|khtn|sudia|tin|gdcd)-[6-9]-[12]-/.test(id);

let index: Promise<SgkCourse[]> | null = null;
const files = new Map<string, Promise<Record<string, SgkBody>>>();

async function getJson(url: string) {
  const r = await fetch(url);
  // a missing file can come back as the app's index.html with status 200
  if (!r.ok || !/json/.test(r.headers.get("content-type") || "")) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

export function loadSgkIndex(): Promise<SgkCourse[]> {
  return (index ??= getJson("/sgk/index.json").then((d) => d.courses as SgkCourse[]).catch((e) => {
    index = null; // try again next time (offline now, online later)
    throw e;
  }));
}

function loadFile(name: string) {
  let p = files.get(name);
  if (!p) {
    p = getJson(`/sgk/${name}.json`).then((d) => d.lessons as Record<string, SgkBody>);
    p.catch(() => files.delete(name));
    files.set(name, p);
  }
  return p;
}

/** The full lesson, ready for the reader. Throws when its file cannot be loaded (offline and never opened). */
export async function loadSgkLesson(id: string): Promise<Lesson> {
  const [subject, grade, semester] = id.split("-");
  const [courses, bodies] = await Promise.all([loadSgkIndex(), loadFile(`${subject}-${grade}-${semester}`)]);
  const course = courses.find((c) => c.id === `${subject}-${grade}`);
  const item = course?.terms[semester]?.find((x) => x.id === id);
  const body = bodies[id];
  if (!course || !item || !body) throw new Error(`Không có bài ${id}`);
  return {
    id,
    title: item.title,
    content: body.content,
    bookName: `${course.name} ${course.grade}`,
    grade: `Lớp ${course.grade}`,
    curriculum: course.series,
    topic: [`Học kì ${semester}`, item.label, item.group].filter(Boolean).join(" · "),
    createdAt: new Date().toISOString(),
    notes: "",
    completed: false,
    subjectId: course.subject,
    semester: Number(semester),
    images: body.images,
    videos: body.videos,
    audio: body.audio,
    quiz: body.quiz,
  };
}

/** The textbook lesson put into the student's list: newest text, their own notes and progress kept. */
export function mergeLesson(lessons: Lesson[], fresh: Lesson): { lessons: Lesson[]; lesson: Lesson } {
  const old = lessons.find((l) => l.id === fresh.id);
  const lesson = old ? { ...fresh, title: old.title || fresh.title, notes: old.notes, completed: old.completed, completedAt: old.completedAt, pinned: old.pinned } : fresh;
  return { lesson, lessons: [lesson, ...lessons.filter((l) => l.id !== fresh.id)] };
}

const KEEP_TEXT = 15;
/**
 * What is written to localStorage and Firestore (1 MB per user): pictures, videos and questions of textbook lessons
 * are left out, and so is the text beyond the 15 opened last. Opening the lesson loads them again by id.
 */
export function compactLessons(lessons: Lesson[]): Lesson[] {
  let kept = 0;
  return lessons.map((l) => {
    if (!isSgkId(l.id)) return l;
    const { images: _i, videos: _v, audio: _a, quiz: _q, ...rest } = l;
    return kept++ < KEEP_TEXT ? rest : { ...rest, content: "" };
  });
}

export function saveLessons(lessons: Lesson[]) {
  try {
    localStorage.setItem("smart_study_lessons_v2", JSON.stringify(compactLessons(lessons)));
  } catch (e) {
    console.warn("Chưa lưu được bài học trên máy:", e);
  }
}

/** Checked textbook questions for a quiz: one subject or all, the student's grade, from different lessons. Empty when none. */
export async function sgkQuestions(subject: string | undefined, grade: string, count = 10): Promise<Question[]> {
  try {
    const g = Number(/\d/.exec(grade)?.[0]);
    const courses = (await loadSgkIndex()).filter((c) => c.grade === g && (!subject || c.subject === subject));
    const names = courses.flatMap((c) => Object.keys(c.terms).map((t) => `${c.id}-${t}`));
    // at most 3 books, so a mixed quiz does not download the whole grade
    const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    const lessons = shuffle((await Promise.all(shuffle(names).slice(0, 3).map(loadFile))).flatMap((f) => Object.values(f)));
    const out: Question[] = [];
    for (let round = 0; out.length < count && round < 4; round++) for (const l of lessons) if (l.quiz[round] && out.length < count) out.push(l.quiz[round]);
    return out;
  } catch {
    return [];
  }
}
