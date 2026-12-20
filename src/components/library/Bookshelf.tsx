import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { Lesson } from "../../types";
import { SUBJECT_DEFINITIONS, detectLessonSubject } from "../LessonLibraryFilterBar";
import { getMascotComponent } from "../CustomMascots";
import { effectsAllowed } from "../../lib/effects";
import { canMarkAsCompleted, loadVerifiedStudyIds } from "../../lib/knowledgeRewards";

// Lesson library as a bookshelf (Task 21): one shelf per subject, one spine per lesson; CSS: .ss-shelf* / .ss-book* / .ss-fly* in src/index.css.
// Spine colours: soft pastel with dark text (all ≥ 7:1).
const SPINE: Record<string, [string, string]> = {
  math: ["#99e6d8", "#134e4a"],
  english: ["#a7e3b5", "#14532d"],
  literature: ["#f9c49a", "#7c2d12"],
  science: ["#a5e4ee", "#164e63"],
  social: ["#f6d58a", "#713f12"],
  informatics: ["#c9dba6", "#365314"],
  civic: ["#f5b3bf", "#881337"],
  other: ["#d6dcd9", "#1f2937"],
};

export interface BookPreview {
  headings: string[];
  cleanParagraphs: string[];
  readingMinutes: number;
  difficulty: { label: string };
  contentType: { type: string; icon: string };
}

interface Props {
  lessons: Lesson[];
  getPreview: (lesson: Lesson) => BookPreview;
  sharedBadges: Record<string, string>;
  onOpen: (lesson: Lesson) => void;
  onTogglePin: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onShare: (lesson: Lesson) => void;
  onRename: (lesson: Lesson) => void;
  onDelete: (lesson: Lesson) => void;
  onCreate: () => void;
  verifiedStudyIds?: string[];
  /** loads the reader chunk so it is ready when the flight ends (no spinner flash) */
  preload: () => Promise<unknown>;
}

// shelf ornaments, one per subject group (aria-hidden, not focusable)
const DECOR = [
  <svg key="plant" viewBox="0 0 48 60" width="40" height="50"><ellipse cx="16" cy="22" rx="7" ry="14" fill="#14b8a6" transform="rotate(-25 16 22)" /><ellipse cx="32" cy="22" rx="7" ry="14" fill="#0d9488" transform="rotate(25 32 22)" /><ellipse cx="24" cy="16" rx="6" ry="15" fill="#2dd4bf" /><path d="M10 36h28l-4 22H14z" fill="#fbbf24" /><rect x="8" y="34" width="32" height="6" rx="2" fill="#f59e0b" /></svg>,
  <svg key="globe" viewBox="0 0 48 60" width="40" height="50"><circle cx="24" cy="24" r="17" fill="#99e6d8" stroke="#0f766e" strokeWidth="2.5" /><path d="M7 24h34M24 7c-8 9-8 25 0 34M24 7c8 9 8 25 0 34" fill="none" stroke="#0f766e" strokeWidth="1.8" /><path d="M24 41v9M14 56h20" stroke="#134e4a" strokeWidth="4" strokeLinecap="round" /></svg>,
  <svg key="stack" viewBox="0 0 56 40" width="50" height="36"><rect x="4" y="28" width="48" height="10" rx="2" fill="#0f766e" /><rect x="8" y="17" width="42" height="10" rx="2" fill="#fbbf24" /><rect x="6" y="6" width="40" height="10" rx="2" fill="#99e6d8" /><path d="M10 33h36M13 22h32M11 11h30" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" /></svg>,
  <svg key="trophy" viewBox="0 0 48 60" width="38" height="48"><path d="M14 8h20v12a10 10 0 0 1-20 0z" fill="#fbbf24" /><path d="M14 12H7a7 7 0 0 0 8 10M34 12h7a7 7 0 0 1-8 10" fill="none" stroke="#f59e0b" strokeWidth="3" /><rect x="21" y="30" width="6" height="12" fill="#f59e0b" /><rect x="12" y="42" width="24" height="12" rx="2" fill="#134e4a" /><rect x="17" y="46" width="14" height="4" rx="1" fill="#fbbf24" /></svg>,
];

const gradeOf = (l: Pick<Lesson, "title" | "grade">) => (l.grade?.startsWith("Lớp") ? l.grade : `Lớp ${l.grade || "6"}`);

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7) >>> 0;

/** Fly the book out of the shelf, open its cover, turn a few pages, then hand over to the reader at 1.5 s (transform/opacity only). */
function playOpen(from: HTMLElement | null, r: DOMRect, lesson: Pick<Lesson, "title" | "grade">, colors: [string, string], icon: string, done: () => void) {
  const W = Math.min(innerWidth * 0.62, 280), H = W * 1.35;
  const left = (innerWidth - W) / 2, top = (innerHeight - H) / 2;
  const fly = document.createElement("div");
  fly.className = "ss-fly";
  fly.setAttribute("aria-hidden", "true");
  const grade = gradeOf(lesson);
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  };
  const spreadEl = el("div", "ss-fly-spread");
  const bookEl = el("div", "ss-fly-book");
  bookEl.style.left = `${left}px`;
  bookEl.style.top = `${top}px`;
  bookEl.style.width = `${W}px`;
  bookEl.style.height = `${H}px`;
  bookEl.style.setProperty("--bg", colors[0]);
  bookEl.style.color = colors[1];

  bookEl.appendChild(el("div", "ss-fly-back ss-cover"));
  const pageEl = el("div", "ss-fly-page");
  for (let i = 0; i < 5; i += 1) pageEl.appendChild(el("i"));
  pageEl.appendChild(el("span", "ss-fly-edge"));
  bookEl.appendChild(pageEl);
  for (let i = 0; i < 3; i += 1) bookEl.appendChild(el("div", "ss-fly-leaf"));

  const coverWrap = el("div", "ss-fly-cover");
  const frontEl = el("div", "ss-fly-front ss-cover");
  const iconEl = el("span", "ss-cover-icon");
  iconEl.textContent = icon;
  const labelEl = el("b", "ss-cover-label");
  labelEl.textContent = lesson.title;
  const footEl = el("small", "ss-cover-foot");
  footEl.textContent = `Smile · ${grade}`;
  frontEl.append(iconEl, labelEl, footEl);
  coverWrap.append(frontEl, el("div", "ss-fly-inside"));
  bookEl.appendChild(coverWrap);

  spreadEl.appendChild(bookEl);
  fly.append(spreadEl, el("div", "ss-fly-flash"));
  document.body.appendChild(fly);
  if (from) from.style.visibility = "hidden";
  const book = fly.querySelector(".ss-fly-book") as HTMLElement;
  const dx = r.left - left, dy = r.top - top, sx = r.width / W, sy = r.height / H;
  const ease = "cubic-bezier(.2,.8,.2,1)";
  const flight = book.animate([
    { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy}) rotateY(70deg)` },
    { transform: `translate(${dx}px,${dy - 28}px) scale(${sx},${sy}) rotateY(70deg)`, offset: 0.25 },
    { transform: "rotateX(6deg) rotateY(-10deg)" },
  ], { duration: 560, easing: ease, fill: "both" });
  const turn = "cubic-bezier(.65,0,.35,1)"; // slow start and end, like a page turned by hand
  // an open book is two covers wide: slide right to centre the spread, shrink it on narrow screens
  const open = Math.min(1, (innerWidth * 0.96) / (2 * W));
  const spread = fly.querySelector(".ss-fly-spread") as HTMLElement;
  spread.style.transformOrigin = `${innerWidth / 2}px ${innerHeight / 2}px`;
  spread.animate([{ transform: "none" }, { transform: `translateX(${(W / 2) * open}px) scale(${open})` }], { delay: 480, duration: 700, easing: turn, fill: "both" });
  fly.querySelectorAll(".ss-fly-leaf").forEach((leaf, i, all) =>
    leaf.animate([{ transform: `translateZ(${(all.length - i) * 0.2}px) rotateY(0)` }, { transform: `translateZ(${i * 0.2}px) rotateY(${-158 + i * 5}deg)` }], { delay: 760 + (all.length - 1 - i) * 150, duration: 480, easing: turn, fill: "both" }));
  (fly.querySelector(".ss-fly-cover") as HTMLElement).animate([{ transform: "translateZ(1px) rotateY(0)" }, { transform: "translateZ(1px) rotateY(-165deg)" }], { delay: 480, duration: 700, easing: turn, fill: "both" });
  (fly.querySelector(".ss-fly-flash") as HTMLElement).animate([{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)", offset: 0.4 }, { opacity: 0, transform: "scale(1.4)" }], { delay: 1220, duration: 460, fill: "both" });
  // counted from the first frame that really moved, so a slow first paint never eats the page turning
  void flight.ready.then(() => setTimeout(() => {
    if (from) from.style.visibility = "";
    done();
    fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: "forwards" }).onfinish = () => fly.remove();
  }, 1500));
}

/** Opens a book from the shelf (`from`) or from a list row (`r` only); `done` runs when it is fully open (1.5 s). */
function flyOpen(from: HTMLElement | null, r: DOMRect, lesson: Pick<Lesson, "title" | "grade">, sub: string, done: () => void) {
  const colors = SPINE[sub] || SPINE.other, icon = SUBJECT_DEFINITIONS.find((s) => s.id === sub)?.icon || "📖";
  // html.ss-flying turns off the app's root view-transition cross-fade (index.css, Task 24): the reader appears under the
  // still-opaque flying book, which then fades out over it, so there is no white dip between the two snapshots
  const root = document.documentElement;
  root.classList.add("ss-flying");
  const end = () => { done(); setTimeout(() => root.classList.remove("ss-flying"), 600); };
  playOpen(from, r, lesson, colors, icon, end);
}

const SGK_SUBJECT: Record<string, string> = { toan: "math", anh: "english", van: "literature", khtn: "science", sudia: "social", tin: "informatics", gdcd: "civic" };
/** The same opening for a textbook lesson in the list: a small book leaves the row. Resolves when the book is open; nothing with effects off. */
export function flySgkRow(row: HTMLElement, id: string, title: string): Promise<void> | undefined {
  if (!effectsAllowed()) return undefined;
  const r = row.getBoundingClientRect(), [sub, grade] = id.split("-");
  return new Promise((ok) => flyOpen(null, new DOMRect(r.left + 12, r.top, 36, r.height), { title, grade: `Lớp ${grade}` as Lesson["grade"] }, SGK_SUBJECT[sub] || "other", ok));
}
export default function Bookshelf({ lessons, getPreview, sharedBadges, onOpen, onTogglePin, onToggleComplete, onShare, onRename, onDelete, onCreate, verifiedStudyIds, preload }: Props) {
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const busy = useRef(false);
  const panel = useRef<HTMLDivElement>(null);

  const levels = useRef<HTMLDivElement>(null);
  const press = useRef<{ timer: number; fired: boolean }>({ timer: 0, fired: false });

  useEffect(() => {
    void preload().catch(() => {});
  }, [preload]);

  // mark the first group of each wrapped shelf level so it gets no bookend against the cabinet side
  useLayoutEffect(() => {
    const box = levels.current;
    if (!box) return;
    const mark = () => {
      let top = NaN;
      for (const el of Array.from(box.children) as HTMLElement[]) { el.toggleAttribute("data-row-first", el.offsetTop !== top); top = el.offsetTop; }
    };
    mark();
    const ro = new ResizeObserver(mark);
    ro.observe(box);
    return () => ro.disconnect();
  }, [lessons]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => { if (!(e.target instanceof Element && e.target.closest(".ss-book-menu,.ss-book-more"))) setMenu(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(null); };
    panel.current?.querySelector("button")?.focus();
    document.addEventListener("pointerdown", close);
    document.addEventListener("scroll", close, true);
    document.addEventListener("keydown", esc);
    addEventListener("resize", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("scroll", close, true); document.removeEventListener("keydown", esc); removeEventListener("resize", close); };
  }, [menu]);

  const open = (l: Lesson, el: HTMLElement) => {
    if (busy.current) return;
    if (!effectsAllowed()) return onOpen(l);
    busy.current = true;
    const ready = preload().catch(() => {});
    flyOpen(el, el.getBoundingClientRect(), l, detectLessonSubject(l), () => void ready.then(() => { busy.current = false; onOpen(l); }));
  };
  const shelf = useRef<HTMLDivElement>(null);
  // menu is absolute inside the shelf (a transformed page ancestor would break position: fixed)
  /** open the menu at a viewport point (toggle: the ⋯ button closes it on a second press) */
  const openMenu = (id: string, px: number, py: number, toggle = false) => {
    const s = shelf.current!.getBoundingClientRect();
    setMenu((m) => (toggle && m?.id === id ? null : { id, x: Math.max(0, Math.min(px - s.left, s.width - 288)), y: py - s.top + 6 }));
  };
  const atFoot = (el: HTMLElement): [number, number] => { const r = el.getBoundingClientRect(); return [r.left, r.bottom]; };

  if (lessons.length === 0) {
    return (
      <div className="ss-shelf ss-shelf-empty"><div className="ss-shelf-levels flex-col">
        <div className="ss-shelf-tier"><div className="ss-shelf-row justify-center items-end">{getMascotComponent(0, 96)}</div><div className="ss-shelf-board" /></div>
        <div className="text-center space-y-3 py-4">
          <p className="ss-shelf-empty-t font-bold text-base">Tủ sách còn trống</p>
          <p className="ss-shelf-empty-s text-sm">Tạo bài học đầu tiên, cuốn sách của bạn sẽ được xếp lên đây.</p>
          <button type="button" onClick={onCreate} className="ss-press min-h-11 px-5 rounded-[14px] bg-[#0f766e] text-white font-bold text-sm shadow-[0_5px_0_#134e4a] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]">
            Tạo bài học mới
          </button>
        </div>
      </div></div>
    );
  }

  const groups = SUBJECT_DEFINITIONS.filter((s) => s.id !== "all")
    .map((s) => ({ s, books: lessons.filter((l) => detectLessonSubject(l) === s.id) }))
    .filter((g) => g.books.length);
  const known = new Set(groups.flatMap((g) => g.books.map((b) => b.id)));
  const rest = lessons.filter((l) => !known.has(l.id));
  const tiers = [...groups.map((g) => ({ key: g.s.id, label: `${g.s.icon} ${g.s.name}`, books: g.books })), ...(rest.length ? [{ key: "other", label: "📚 Khác", books: rest }] : [])];
  const cur = menu && lessons.find((l) => l.id === menu.id);
  const prev = cur ? getPreview(cur) : null;

  return (
    <div ref={shelf} className="ss-shelf" aria-label="Tủ sách bài học">
      <div ref={levels} className="ss-shelf-levels">
      {tiers.map((t, ti) => (
        <section key={t.key} className="ss-shelf-tier" style={{ "--n": t.books.length } as CSSProperties} aria-label={`Ngăn ${t.label}`}>
          <div className="ss-shelf-plate">{t.label} <span>· {t.books.length} cuốn</span></div>
          <ul className="ss-shelf-row">
            {t.books.map((l) => {
              const sub = detectLessonSubject(l);
              const [bg, fg] = SPINE[sub] || SPINE.other;
              const h = hash(l.id);
              const icon = SUBJECT_DEFINITIONS.find((s) => s.id === detectLessonSubject(l))?.icon || "📖";
              const w = Math.min(82, 58 + Math.round(Math.log10((l.content || "").length + 10) * 4));
              return (
                <li key={l.id} className="ss-book-slot">
                  <button
                    type="button"
                    className="ss-book"
                    style={{ "--bg": bg, "--fg": fg, "--w": `${w}px`, "--h": `${192 + (h % 4) * 12}px`, "--lean": h % 5 === 0 ? `${h % 2 ? 4 : -4}deg` : "0deg" } as CSSProperties}
                    aria-label={`Mở bài: ${l.title}`}
                    aria-keyshortcuts="Shift+F10"
                    title={l.title}
                    onClick={(e) => { if (press.current.fired) { press.current.fired = false; return; } open(l, e.currentTarget); }}
                    onContextMenu={(e) => { e.preventDefault(); if (e.clientX || e.clientY) openMenu(l.id, e.clientX, e.clientY); else openMenu(l.id, ...atFoot(e.currentTarget)); }}
                    onKeyDown={(e) => { if ((e.shiftKey && e.key === "F10") || e.key === "ContextMenu") { e.preventDefault(); openMenu(l.id, ...atFoot(e.currentTarget)); } }}
                    onPointerDown={(e) => {
                      if (e.pointerType === "mouse") return;
                      const { clientX: x, clientY: y } = e;
                      press.current.fired = false;
                      press.current.timer = window.setTimeout(() => { press.current.fired = true; openMenu(l.id, x, y); }, 500);
                    }}
                    onPointerUp={() => clearTimeout(press.current.timer)}
                    onPointerLeave={() => clearTimeout(press.current.timer)}
                    onPointerCancel={() => clearTimeout(press.current.timer)}
                  >
                    <span className="ss-b3-shadow" />
                    <span className="ss-b3">
                      <span className="ss-b3-top" />
                      <span className="ss-b3-side ss-cover"><span className="ss-cover-icon" style={{ fontSize: 22, top: 16, display: "block", textAlign: "center" }}>{icon}</span></span>
                      <span className="ss-b3-spine">
                        <span className="ss-spine-icon" aria-hidden="true">{icon}</span>
                        <span className="ss-book-title">{l.title}</span>
                        <span className="ss-spine-grade">{gradeOf(l).replace("Lớp ", "L")}</span>
                        {l.completed && <span className="ss-book-done" aria-hidden="true">✓</span>}
                        {l.pinned && <span className="ss-book-mark" aria-hidden="true" />}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="ss-book-more"
                    aria-label={`Tùy chọn bài: ${l.title}`}
                    aria-haspopup="menu"
                    aria-expanded={menu?.id === l.id}
                    onClick={(e) => openMenu(l.id, ...atFoot(e.currentTarget), true)}
                  >
                    ⋯
                  </button>
                </li>
              );
            })}
            <li className="ss-deco" aria-hidden="true">{DECOR[ti % DECOR.length]}</li>
          </ul>
          <div className="ss-shelf-board" />
        </section>
      ))}
      </div>

      {cur && prev && menu && (
        <div ref={panel} role="menu" aria-label={`Tùy chọn: ${cur.title}`} className="ss-book-menu" style={{ left: menu.x, top: menu.y }}>
          <p className="font-bold text-sm leading-snug line-clamp-2">{cur.title}</p>
          <p className="ss-book-menu-meta">
            {cur.grade?.startsWith("Lớp") ? cur.grade : `Lớp ${cur.grade || "6"}`} · {prev.contentType.icon} {prev.contentType.type} · {prev.difficulty.label} · ~{prev.readingMinutes} phút
            {sharedBadges[cur.id] && <> · 🔗 #{sharedBadges[cur.id]}</>}
          </p>
          <p className="ss-book-menu-sum line-clamp-3">{cur.notes || cur.topic || prev.cleanParagraphs[0] || "Chưa có tóm tắt."}</p>
          {prev.headings.length > 0 && <p className="ss-book-menu-meta line-clamp-2">Mục: {prev.headings.join(" · ")}</p>}
          <div className="ss-book-menu-acts">
            {(() => {
              const canComplete = canMarkAsCompleted({
                alreadyCompleted: cur.completed,
                verifiedIds: verifiedStudyIds ?? loadVerifiedStudyIds(),
                candidateIds: [cur.id],
              });
              return [
                ["📖 Mở bài đọc", () => onOpen(cur)],
                [cur.pinned ? "🔖 Bỏ lưu Bookmark" : "🔖 Lưu vào Bookmarks", () => onTogglePin(cur.id)],
                cur.completed
                  ? ["↺ Bỏ đánh dấu đã học", () => onToggleComplete(cur.id)]
                  : canComplete
                    ? ["✓ Đánh dấu đã học", () => onToggleComplete(cur.id)]
                    : ["🔒 Học xong bài để đánh dấu", () => onOpen(cur)],
                ["✏️ Đổi tên bài", () => onRename(cur)],
                ["🔗 Tạo link chia sẻ", () => onShare(cur)],
                ["🗑️ Xóa bài học", () => onDelete(cur)],
              ];
            })().map(([label, fn], i) => (
              <button key={i} type="button" role="menuitem" className={i === 5 ? "is-danger" : ""} onClick={() => { setMenu(null); (fn as () => void)(); }}>
                {label as string}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
