import React, { useMemo } from "react";
import type { KnowledgeNode } from "../KnowledgeMap";
import type { DailyQuest, UserProgress } from "../../types";
import { INITIAL_COMPETITORS } from "../Leaderboard";

// "Hành trình" view of the knowledge map (mẫu 04 + nút đất sét mẫu 02).
type StageState = "done" | "now" | "open" | "lock";

const OFFSETS = [0, -56, -80, -56, 0, 56, 80, 56]; // zigzag like mẫu 04
const CHEST_EVERY = 4;
const SUBJECT_EMOJI: Record<string, string> = {
  "Toán Học": "📐", "Khoa học tự nhiên": "🔬", "Tiếng Anh": "💬", "Tin Học": "💻", "Môn học khác": "📚",
};

/** Prerequisite order inside one subject (Kahn); ties and cycles fall back to `order`. */
export function orderByPrerequisites(nodes: KnowledgeNode[]): KnowledgeNode[] {
  const ids = new Set(nodes.map(n => n.id));
  const left = [...nodes].sort((a, b) => a.order - b.order);
  const out: KnowledgeNode[] = [];
  const placed = new Set<string>();
  while (left.length) {
    let i = left.findIndex(n => n.prerequisites.every(p => !ids.has(p) || placed.has(p)));
    if (i < 0) i = 0;
    const [n] = left.splice(i, 1);
    out.push(n);
    placed.add(n.id);
  }
  return out;
}

/** ★ = first unfinished stage; others are locked while a prerequisite is unfinished. */
export function stageStates(ordered: KnowledgeNode[], all: KnowledgeNode[]): Map<string, StageState> {
  const byId = new Map(all.map(n => [n.id, n]));
  const nowId = ordered.find(n => !n.completed)?.id;
  return new Map(ordered.map(n => [n.id,
    n.completed ? "done"
    : n.id === nowId ? "now"
    : n.prerequisites.some(p => byId.get(p) && !byId.get(p)!.completed) ? "lock"
    : "open"]));
}

const STATE_TEXT: Record<StageState, string> = { done: "Đã xong", now: "Bắt đầu", open: "Đã mở", lock: "Chưa mở" };

interface JourneyPathProps {
  allNodes: KnowledgeNode[];
  visibleIds: Set<string>;
  subjects: string[];
  selectedSubject: string;
  selectedNodeId?: string;
  onSelectSubject: (s: string) => void;
  onSelectNode: (n: KnowledgeNode) => void;
  onNavigateTab: (tab: string) => void;
  progress: UserProgress;
  dailyQuests?: DailyQuest[];
  inspector?: React.ReactNode;
}

export default function JourneyPath({
  allNodes, visibleIds, subjects, selectedSubject, selectedNodeId,
  onSelectSubject, onSelectNode, onNavigateTab, progress, dailyQuests, inspector,
}: JourneyPathProps) {
  const sections = useMemo(() => {
    const list = selectedSubject === "all" ? subjects : [selectedSubject];
    return list.map(subject => {
      const ordered = orderByPrerequisites(allNodes.filter(n => n.subject === subject));
      return {
        subject,
        ordered,
        states: stageStates(ordered, allNodes),
        shown: ordered.filter(n => visibleIds.has(n.id)),
      };
    });
  }, [allNodes, visibleIds, subjects, selectedSubject]);

  const mascotSubject = sections.find(s => s.shown.some(n => s.states.get(n.id) === "now"))?.subject;

  // Leaderboard tab's own bot list + the user, same grade filter as that tab.
  const board = useMemo(() => {
    const grade = progress.grade || "Lớp 6";
    let nick = "";
    try { nick = localStorage.getItem("smart_study_nickname_v2") || ""; } catch { /* private mode */ }
    // Name fallback matches Leaderboard.tsx
    const me = { id: "me", name: progress.displayName || nick || "Học Viên Ưu Tú", points: progress.points, avatarEmoji: "", me: true };
    const rows = [...INITIAL_COMPETITORS.filter(c => c.grade === grade).map(c => ({ ...c, me: false })), me]
      .sort((a, b) => b.points - a.points)
      .map((r, i) => ({ ...r, rank: i + 1 }));
    const top = rows.slice(0, 3);
    const mine = rows.find(r => r.me)!;
    return { grade, rows: top.some(r => r.me) ? top : [...top, mine] };
  }, [progress.grade, progress.displayName, progress.points]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-8 min-w-0 space-y-5">
        {sections.map(sec => {
          const done = sec.ordered.filter(n => n.completed).length;
          const now = sec.ordered.find(n => sec.states.get(n.id) === "now");
          let k = 0; // zigzag index, chests included
          return (
            <section key={sec.subject} aria-label={`Hành trình ${sec.subject}`}
              className="ss-starfield ss-jr-stars rounded-2xl border border-slate-200/90 bg-white p-3 sm:p-5">
              <div className="ss-jr-unit">
                <div className="min-w-0">
                  <p className="ss-jr-unit-kicker">{SUBJECT_EMOJI[sec.subject] || "📚"} {sec.subject}</p>
                  <h2 className="font-display font-bold text-lg sm:text-xl leading-tight">
                    {done} / {sec.ordered.length} chặng đã xong
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2 sm:ml-auto">
                  {now && (
                    <button type="button" className="ss-jr-btn ss-jr-btn-sun" onClick={() => onSelectNode(now)}>Học tiếp</button>
                  )}
                  <button type="button" className="ss-jr-btn ss-jr-btn-ghost" onClick={() => onNavigateTab("quiz")}>Luyện tập</button>
                </div>
              </div>

              {sec.shown.length === 0 ? (
                <p className="text-sm text-slate-600 text-center py-8">Không có chặng nào khớp bộ lọc.</p>
              ) : (
                <ol className="ss-jr-path" aria-label={`Các chặng môn ${sec.subject}`}>
                  {sec.shown.map((n, i) => {
                    const st = sec.states.get(n.id)!;
                    const chest = i > 0 && i % CHEST_EVERY === 0;
                    const chestX = chest ? OFFSETS[k++ % OFFSETS.length] : 0;
                    const x = OFFSETS[k++ % OFFSETS.length];
                    const step = sec.ordered.indexOf(n) + 1;
                    return (
                      <React.Fragment key={n.id}>
                        {chest && (
                          <li className="ss-jr-row" style={{ "--x": `${chestX}px` } as React.CSSProperties}>
                            <span className="ss-jr-chest" role="img" aria-label="Rương quà (mốc trang trí)">🎁</span>
                          </li>
                        )}
                        <li className="ss-jr-row" style={{ "--x": `${x}px` } as React.CSSProperties}>
                          <button
                            type="button"
                            onClick={() => onSelectNode(n)}
                            aria-label={`Chặng ${step}: ${n.title}, ${STATE_TEXT[st]}`}
                            aria-pressed={selectedNodeId === n.id}
                            title={n.title}
                            className={`ss-jr-node ss-jr-${st}`}
                          >
                            {st === "now" && <span className="ss-jr-pill" aria-hidden="true">Bắt đầu</span>}
                            <span aria-hidden="true">{st === "done" ? "✓" : st === "now" ? "★" : st === "lock" ? "🔒" : n.iconText}</span>
                          </button>
                          <span className="ss-jr-label" aria-hidden="true">{n.title}</span>
                          {st === "now" && sec.subject === mascotSubject && (
                            <img src="/mascots/whale/thinking.webp" alt="" aria-hidden="true" className="ss-jr-mascot"
                              data-side={x <= 0 ? "right" : "left"} />
                          )}
                        </li>
                      </React.Fragment>
                    );
                  })}
                </ol>
              )}
            </section>
          );
        })}
      </div>

      <aside className="lg:col-span-4 space-y-4" aria-label="Cột bên Hành trình">
        {inspector}

        {dailyQuests && dailyQuests.length > 0 && (
          <section className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-bold text-base text-slate-900">Kế hoạch hôm nay</h3>
              <button type="button" onClick={() => onNavigateTab("dashboard")} className="text-xs font-bold uppercase ss-jr-link hover:underline cursor-pointer">Xem</button>
            </div>
            <ul className="space-y-2.5">
              {dailyQuests.map(q => {
                const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));
                const label = q.text.split(":").slice(1).join(":").trim() || q.text;
                return (
                  <li key={q.id} className="flex items-center gap-3">
                    <span className="text-xl w-7 text-center" aria-hidden="true">{q.completed ? "✅" : "🎯"}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 leading-snug">{label} · {Math.min(q.current, q.target)}/{q.target}</p>
                      <div className="h-2.5 mt-1 rounded-full bg-slate-100 overflow-hidden" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                        <i className="block h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-amber-800 whitespace-nowrap ss-lib-amber">+{q.rewardXp} XP</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-slate-900">Bảng xếp hạng {board.grade}</h3>
            <button type="button" onClick={() => onNavigateTab("leaderboard")} className="text-xs font-bold uppercase ss-jr-link hover:underline cursor-pointer">Xem</button>
          </div>
          <p className="text-xs text-slate-600 mb-2">Đối thủ là bot luyện tập của SmartStudy, không phải bạn cùng lớp.</p>
          <ol className="space-y-1">
            {board.rows.map(r => (
              <li key={r.id} className={`flex items-center gap-3 px-2 py-1.5 rounded-xl text-sm font-semibold text-slate-800 ${r.me ? "bg-teal-50 ss-jr-me" : ""}`}>
                <span className="w-6 text-center font-display font-bold text-slate-600">{r.rank}</span>
                <span className="w-8 h-8 rounded-full grid place-items-center bg-teal-700 text-white text-sm font-bold shrink-0" aria-hidden="true">
                  {r.avatarEmoji || r.name.trim().charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex flex-col">
                  <span className="leading-snug">{r.name}{r.me ? " (Bạn)" : ""}</span>
                  {!r.me && <span className="text-xs font-medium text-slate-600">Bot luyện tập</span>}
                </span>
                <span className="ml-auto text-slate-600 tabular-nums whitespace-nowrap">{r.points.toLocaleString("vi-VN")} XP</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs">
          <h3 className="font-display font-bold text-base text-slate-900 mb-2">Đổi môn học</h3>
          <div className="flex flex-wrap gap-2">
            {["all", ...subjects].map(s => (
              <button key={s} type="button" onClick={() => onSelectSubject(s)} aria-pressed={selectedSubject === s}
                className={`ss-jr-chip ${selectedSubject === s ? "is-on" : ""}`}>
                {s === "all" ? "🗺️ Tất cả" : `${SUBJECT_EMOJI[s] || "📚"} ${s}`}
              </button>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
