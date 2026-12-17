import { useEffect, useMemo, useState } from "react";
import { Check, Image as ImageIcon, LoaderCircle, Video } from "lucide-react";
import type { Lesson } from "../../types";
import { SUBJECT_DEFINITIONS } from "../LessonLibraryFilterBar";
import { loadSgkIndex, type SgkCourse, type SgkItem } from "../../lib/sgk";
import { fold } from "../../lib/localMind";
import { flySgkRow } from "./Bookshelf";

// Textbook lessons by grade, subject and semester, in the order of the book. Names come from public/sgk/index.json;
// the lesson itself is loaded when opened (App.tsx openSgkLesson).

interface Props {
  grade: string; // the student's own grade, "Lớp 8"
  query: string;
  lessons: Lesson[]; // the student's list, for the "đã học" marks
  openingId: string | null;
  onOpen: (id: string, flight?: Promise<void>) => void; // flight: the book-opening effect, resolved when the book is open
  requestedPick?: { subject: string; grade: number; token: number } | null;
}

const PICK_KEY = "smartstudy_sgk_pick";
const readPick = (): { subject?: string; grade?: number; semester?: string } => {
  try {
    return JSON.parse(localStorage.getItem(PICK_KEY) || "{}");
  } catch {
    return {};
  }
};
/** School year: semester 2 from mid-January to July. */
const currentSemester = () => {
  const d = new Date();
  const m = d.getMonth() + 1;
  return (m === 1 && d.getDate() >= 15) || (m >= 2 && m <= 7) ? "2" : "1";
};

export default function SgkCatalog({ grade, query, lessons, openingId, onOpen, requestedPick }: Props) {
  const [courses, setCourses] = useState<SgkCourse[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [pick, setPick] = useState(() => {
    const p = readPick();
    if (requestedPick) {
      return { subject: requestedPick.subject, grade: requestedPick.grade, semester: p.semester || currentSemester() };
    }
    return { subject: p.subject || "math", grade: p.grade || Number(/\d/.exec(grade)?.[0]) || 6, semester: p.semester || currentSemester() };
  });
  useEffect(() => {
    if (!requestedPick) return;
    setPick((prev) => {
      const next = { ...prev, subject: requestedPick.subject, grade: requestedPick.grade };
      try {
        localStorage.setItem(PICK_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, [requestedPick?.token]);
  const load = () => {
    setFailed(false);
    loadSgkIndex().then(setCourses, () => setFailed(true));
  };
  useEffect(load, []);
  const choose = (next: Partial<typeof pick>) => {
    const p = { ...shown, ...next };
    setPick(p);
    try {
      localStorage.setItem(PICK_KEY, JSON.stringify(p));
    } catch {}
  };

  // Only what has lessons is offered; a remembered or default choice that has none moves to the nearest that does
  const has = (p: typeof pick) => !!courses?.find((c) => c.subject === p.subject && c.grade === p.grade)?.terms[p.semester]?.length;
  const shown = useMemo(() => {
    if (!courses || has(pick)) return pick;
    const all = courses.flatMap((c) => Object.keys(c.terms).map((semester) => ({ subject: c.subject, grade: c.grade, semester })));
    const near = (p: typeof pick) => (p.grade === pick.grade ? 4 : 0) + (p.subject === pick.subject ? 2 : 0) + (p.semester === pick.semester ? 1 : 0);
    return all.sort((a, b) => near(b) - near(a))[0] || pick;
  }, [courses, pick]);

  const done = useMemo(() => new Set(lessons.filter((l) => l.completed).map((l) => l.id)), [lessons]);
  const q = fold(query.trim());
  // a search looks through every book; otherwise the chosen book and semester, grouped by chapter
  const groups = useMemo(() => {
    if (!courses) return [];
    if (q) {
      return courses
        .map((c) => ({
          name: `${c.name} ${c.grade}`,
          items: Object.values(c.terms).flat().filter((x) => fold(`${x.label} ${x.title} ${c.name} ${c.grade}`).includes(q)).slice(0, 30),
        }))
        .filter((g) => g.items.length);
    }
    const out: { name: string; items: SgkItem[] }[] = [];
    for (const x of courses.find((c) => c.subject === shown.subject && c.grade === shown.grade)?.terms[shown.semester] || []) {
      if (out.at(-1)?.name !== x.group) out.push({ name: x.group, items: [] });
      out.at(-1)!.items.push(x);
    }
    return out;
  }, [courses, q, shown]);

  if (failed) {
    return (
      <div className="ss-card p-6 text-center">
        <p className="text-base text-slate-800">Chưa tải được danh sách bài. Kiểm tra mạng rồi thử lại.</p>
        <button type="button" onClick={load} className="ss-action-outline mt-3">Thử lại</button>
      </div>
    );
  }

  const chip = (on: boolean) =>
    `min-h-11 rounded-full border px-4 text-base font-semibold transition-colors ${on ? "border-[#0f766e] bg-[#0f766e] text-white" : "border-slate-300 bg-white text-slate-800 hover:bg-[#f0fdfa]"}`;
  const subjects = SUBJECT_DEFINITIONS.filter((s) => s.id !== "all" && s.id !== "other");

  return (
    <div className="space-y-5">
      {!q && courses && (
        <div className="space-y-3">
          <div role="group" aria-label="Chọn lớp" className="flex flex-wrap gap-2">
            {[6, 7, 8, 9].filter((g) => courses?.some((c) => c.grade === g)).map((g) => (
              <button key={g} type="button" aria-pressed={shown.grade === g} data-toggle-badge onClick={() => choose({ grade: g })} className={chip(shown.grade === g)}>Lớp {g}</button>
            ))}
          </div>
          <div role="group" aria-label="Chọn môn" className="flex flex-wrap gap-2">
            {subjects.filter((s) => courses?.some((c) => c.subject === s.id && c.grade === shown.grade)).map((s) => (
              <button key={s.id} type="button" aria-pressed={shown.subject === s.id} data-toggle-badge onClick={() => choose({ subject: s.id })} className={chip(shown.subject === s.id)}>{s.shortName}</button>
            ))}
          </div>
          <div role="group" aria-label="Chọn học kì" className="flex flex-wrap gap-2">
            {["1", "2"].filter((t) => has({ ...shown, semester: t })).map((t) => (
              <button key={t} type="button" aria-pressed={shown.semester === t} data-toggle-badge onClick={() => choose({ semester: t })} className={chip(shown.semester === t)}>Học kì {t}</button>
            ))}
          </div>
        </div>
      )}

      {!courses ? (
        <p role="status" className="flex items-center gap-2 text-base text-slate-700"><LoaderCircle aria-hidden="true" className="size-5 animate-spin" /> Đang tải danh sách bài…</p>
      ) : !groups.length ? (
        <p className="ss-card p-6 text-center text-base text-slate-800">{q ? `Không có bài học nào khớp “${query.trim()}”.` : "Chưa có bài nào."}</p>
      ) : (
        groups.map((g, i) => (
          <section key={`${g.name}-${i}`} aria-label={g.name || "Bài học"} className="ss-card overflow-hidden">
            {g.name && <h2 className="border-b border-slate-200 bg-[#f0fdfa] px-4 py-3 text-lg font-bold text-[#134e4a]">{g.name}</h2>}
            <ul>
              {g.items.map((x) => (
                <li key={x.id} className="border-b border-slate-100 last:border-b-0">
                  <button type="button" disabled={!!openingId} onClick={(e) => !document.documentElement.classList.contains("ss-flying") && onOpen(x.id, flySgkRow(e.currentTarget, x.id, x.label ? `${x.label}. ${x.title}` : x.title))} className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-[#f0fdfa]">
                    <span className="min-w-0 flex-1 text-base text-slate-900">
                      {x.label && <span className="font-semibold text-[#0f766e]">{x.label}. </span>}
                      {x.title}
                    </span>
                    {!!x.i && <ImageIcon aria-label="Có hình ảnh" className="size-4 shrink-0 text-slate-500" />}
                    {!!x.v && <Video aria-label="Có video" className="size-5 shrink-0 text-slate-500" />}
                    {openingId === x.id ? <LoaderCircle aria-label="Đang mở" className="size-5 shrink-0 animate-spin text-[#0f766e]" /> : done.has(x.id) && <Check aria-label="Đã học" className="size-5 shrink-0 text-[#0f766e]" />}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
