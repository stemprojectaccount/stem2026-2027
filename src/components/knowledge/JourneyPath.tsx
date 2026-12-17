import React, { useEffect, useMemo, useRef, useState } from "react";
import type { KnowledgeNode } from "../KnowledgeMap";
import type { DailyQuest, UserProgress } from "../../types";
import { INITIAL_COMPETITORS } from "../Leaderboard";
import { getSubjectTheme } from "../../config/subjectThemes";

// "Hành trình" view of the knowledge map with 4-layer subject themes, glassmorphism,
// animated SVG path connectors, active beacon halo, and locked-node micro-shake + tooltip.
type StageState = "done" | "now" | "open" | "lock";

const OFFSETS = [0, -56, -80, -56, 0, 56, 80, 56]; // zigzag path
const CHEST_EVERY = 4;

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
  const [loadedImgs, setLoadedImgs] = useState<Record<string, boolean>>({});
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
  const [shakingNodeId, setShakingNodeId] = useState<string | null>(null);
  const [lockedHint, setLockedHint] = useState<{ nodeId: string; message: string } | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, []);

  const byId = useMemo(() => new Map(allNodes.map(n => [n.id, n])), [allNodes]);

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

  const handleNodeClick = (node: KnowledgeNode, st: StageState) => {
    if (st === "lock") {
      const missingPrereq = node.prerequisites
        .map(id => byId.get(id))
        .find(p => p && !p.completed);
      const message = missingPrereq
        ? `Hoàn thành “${missingPrereq.title}” để mở chặng này`
        : "Hoàn thành chặng trước đó để mở khóa";

      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);

      setShakingNodeId(node.id);
      setLockedHint({ nodeId: node.id, message });
      shakeTimerRef.current = window.setTimeout(() => setShakingNodeId(null), 220);
      hintTimerRef.current = window.setTimeout(() => setLockedHint(null), 3200);
    } else {
      setLockedHint(null);
    }
    onSelectNode(node);
  };

  // Leaderboard tab's own bot list + the user, same grade filter as that tab.
  const board = useMemo(() => {
    const grade = progress.grade || "Lớp 6";
    let nick = "";
    try { nick = localStorage.getItem("smart_study_nickname_v2") || ""; } catch { /* private mode */ }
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
        {sections.map((sec, secIdx) => {
          const theme = getSubjectTheme(sec.subject);
          const done = sec.ordered.filter(n => n.completed).length;
          const now = sec.ordered.find(n => sec.states.get(n.id) === "now");
          const imgKey = `${theme.id}:${theme.imageUrl}`;
          const isImgLoaded = !!loadedImgs[imgKey];
          const isImgFailed = !!failedImgs[imgKey];

          // Precompute zigzag positions so SVG path connectors align smoothly between stages
          let k = 0;
          const positioned = sec.shown.map((n, i) => {
            const chest = i > 0 && i % CHEST_EVERY === 0;
            const chestX = chest ? OFFSETS[k++ % OFFSETS.length] : 0;
            const x = OFFSETS[k++ % OFFSETS.length];
            const st = sec.states.get(n.id)!;
            return { node: n, st, chest, chestX, x, step: sec.ordered.indexOf(n) + 1 };
          });

          return (
            <section
              key={sec.subject}
              aria-label={`Hành trình ${sec.subject}`}
              className={`ss-jr-themed-stage ss-stagger-item rounded-2xl border ${theme.borderClass} p-3 sm:p-5 shadow-xs`}
              style={{
                "--stagger-i": secIdx,
                backgroundImage: `${theme.svgOverlayPattern}, ${theme.fallbackBackground}`,
                "--ss-scrim-light": theme.scrimLight,
                "--ss-scrim-dark": theme.scrimDark,
                "--ss-node-ring": theme.palette.activeRing,
                "--ss-jr-label-bg": theme.labelBg,
                "--ss-jr-label-border": theme.labelBorder,
                "--ss-jr-label-text": theme.labelText,
              } as React.CSSProperties}
            >
              {/* Layer 1: High-resolution 16:9 artwork with smooth opacity fade-in and silent fallback */}
              {!isImgFailed && (
                <img
                  src={theme.imageUrl}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className={`ss-jr-bg-img ${isImgLoaded ? "is-loaded" : ""}`}
                  onLoad={() => setLoadedImgs(prev => (prev[imgKey] ? prev : { ...prev, [imgKey]: true }))}
                  onError={() => setFailedImgs(prev => ({ ...prev, [imgKey]: true }))}
                />
              )}
              {/* Layer 2: Calibrated Light/Dark readability scrim */}
              <div className="ss-jr-bg-scrim" aria-hidden="true" />

              {/* Layer 3: Header & Interactive Path */}
              <div
                className="ss-jr-unit"
                style={{
                  background: theme.headerGradient,
                  boxShadow: `0 5px 0 ${theme.headerShadowColor}, inset 0 2px 0 rgba(255, 255, 255, 0.2)`,
                }}
              >
                <div className="min-w-0">
                  <p className="ss-jr-unit-kicker">{theme.emoji} {sec.subject}</p>
                  <h2 className="font-display font-bold text-lg sm:text-xl leading-tight">
                    {done} / {sec.ordered.length} chặng đã xong
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2 sm:ml-auto">
                  {now && (
                    <button type="button" className="btn-base ss-jr-btn ss-jr-btn-sun" onClick={() => onSelectNode(now)}>
                      Học tiếp
                    </button>
                  )}
                  <button type="button" className="btn-base ss-jr-btn ss-jr-btn-ghost" onClick={() => onNavigateTab("quiz")}>
                    Luyện tập
                  </button>
                </div>
              </div>

              {positioned.length === 0 ? (
                <div className="my-6 mx-auto max-w-xs rounded-xl bg-white/92 backdrop-blur-md border border-slate-200/80 px-4 py-5 text-center shadow-2xs">
                  <p className="text-sm font-semibold text-slate-700">Không có chặng nào khớp bộ lọc.</p>
                </div>
              ) : (
                <ol className="ss-jr-path" aria-label={`Các chặng môn ${sec.subject}`}>
                  {positioned.map((item, i) => {
                    const { node: n, st, chest, chestX, x, step } = item;
                    const prevItem = i > 0 ? positioned[i - 1] : null;
                    const isActiveConnector = st === "now" || (prevItem?.st === "done" && st === "open");
                    const isCompletedConnector = prevItem?.st === "done" && st === "done";
                    const isLockedShaking = shakingNodeId === n.id;
                    const showHint = lockedHint?.nodeId === n.id;

                    return (
                      <React.Fragment key={n.id}>
                        {prevItem && (
                          <li aria-hidden="true" className="w-full flex justify-center -my-3 pointer-events-none select-none">
                            <svg width="240" height="32" viewBox="0 0 240 32" className="overflow-visible">
                              <path
                                d={`M ${120 + prevItem.x} 2 C ${120 + prevItem.x} 16, ${120 + x} 16, ${120 + x} 30`}
                                fill="none"
                                stroke={isCompletedConnector || isActiveConnector ? theme.palette.pathActiveStroke : theme.palette.pathStroke}
                                strokeWidth={isCompletedConnector || isActiveConnector ? 3.5 : 2.5}
                                strokeLinecap="round"
                                strokeDasharray={isCompletedConnector ? "none" : "6 6"}
                                className={isActiveConnector ? "ss-jr-connector-active" : undefined}
                              />
                            </svg>
                          </li>
                        )}
                        {chest && (
                          <li className="ss-jr-row" style={{ "--x": `${chestX}px` } as React.CSSProperties}>
                            <span className="ss-jr-chest" role="img" aria-label="Rương quà (mốc trang trí)">🎁</span>
                          </li>
                        )}
                        <li className="ss-jr-row" style={{ "--x": `${x}px` } as React.CSSProperties}>
                          <button
                            type="button"
                            onClick={() => handleNodeClick(n, st)}
                            aria-label={`Chặng ${step}: ${n.title}, ${STATE_TEXT[st]}`}
                            aria-pressed={selectedNodeId === n.id}
                            title={n.title}
                            className={`ss-jr-node ss-jr-${st} ${isLockedShaking ? "ss-jr-lock-shake" : ""}`}
                          >
                            {st === "now" && <span className="ss-jr-pill" aria-hidden="true">Bắt đầu</span>}
                            <span aria-hidden="true">{st === "done" ? "✓" : st === "now" ? "★" : st === "lock" ? "🔒" : n.iconText}</span>
                          </button>
                          <span className="ss-jr-label" aria-hidden="true">{n.title}</span>
                          {showHint && (
                            <div
                              role="status"
                              className="ss-popover-enter mt-1 max-w-[230px] rounded-xl border border-amber-200 bg-white/96 backdrop-blur-md px-3 py-1.5 text-center text-xs font-semibold text-amber-900 shadow-md"
                              style={{ transform: `translateX(${x}px)` }}
                            >
                              {lockedHint.message}
                            </div>
                          )}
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
          <section className="ss-card-elevate bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-bold text-base text-slate-900">Kế hoạch hôm nay</h3>
              <button type="button" onClick={() => onNavigateTab("dashboard")} className="text-xs font-bold uppercase ss-jr-link hover:underline cursor-pointer whitespace-nowrap">Xem</button>
            </div>
            <ul className="space-y-2.5">
              {dailyQuests.map(q => {
                const ratio = Math.min(1, Math.max(0, q.current / Math.max(1, q.target)));
                const pct = Math.round(ratio * 100);
                const label = q.text.split(":").slice(1).join(":").trim() || q.text;
                return (
                  <li key={q.id} className="flex items-center gap-3">
                    <span className="text-xl w-7 text-center" aria-hidden="true">{q.completed ? "✅" : "🎯"}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 leading-snug">{label} · {Math.min(q.current, q.target)}/{q.target}</p>
                      <div className="ss-progress-track h-2.5 mt-1 bg-slate-100" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                        <i className="ss-progress-fill bg-amber-400" style={{ transform: `scaleX(${ratio})` }} />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-amber-800 whitespace-nowrap ss-lib-amber">+{q.rewardXp} XP</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="ss-card-elevate bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-slate-900">Bảng xếp hạng {board.grade}</h3>
            <button type="button" onClick={() => onNavigateTab("leaderboard")} className="text-xs font-bold uppercase ss-jr-link hover:underline cursor-pointer whitespace-nowrap">Xem</button>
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

        <section className="ss-card-elevate bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs">
          <h3 className="font-display font-bold text-base text-slate-900 mb-2">Đổi môn học</h3>
          <div className="flex flex-wrap gap-2">
            {["all", ...subjects].map(s => {
              const t = getSubjectTheme(s);
              return (
                <button key={s} type="button" onClick={() => onSelectSubject(s)} aria-pressed={selectedSubject === s}
                  className={`btn-base ss-jr-chip ${selectedSubject === s ? "is-on" : ""}`}>
                  {s === "all" ? "🗺️ Tất cả" : `${t.emoji} ${s}`}
                </button>
              );
            })}
          </div>
        </section>
      </aside>
    </div>
  );
}
