import type { Lesson, UserProgress } from "../types";

export const CHEST_EVERY = 4;
export const MILESTONE_CHEST_REWARD = { xp: 50, coins: 30 } as const;
export const COMPLETE_CHEST_REWARD = { xp: 80, coins: 50 } as const;
export const WEEKLY_NODE_COMPLETIONS_KEY = "smart_study_weekly_node_completions_v1";

export type KnowledgeChestStatus = "locked" | "ready" | "claimed";

export interface KnowledgeChestSpec {
  id: string;
  subject: string;
  requiredCount: number;
  xp: number;
  coins: number;
  kind: "milestone" | "complete";
  label: string;
}

export function slugifySubject(subject: string): string {
  return subject
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "mon-hoc";
}

export function getMilestoneChestSpec(subject: string, requiredCount: number): KnowledgeChestSpec {
  const slug = slugifySubject(subject);
  return {
    id: `chest:${slug}:milestone-${requiredCount}`,
    subject,
    requiredCount,
    xp: MILESTONE_CHEST_REWARD.xp,
    coins: MILESTONE_CHEST_REWARD.coins,
    kind: "milestone",
    label: `Rương mốc ${requiredCount} chặng (${subject})`,
  };
}

export function getSubjectCompleteChestSpec(subject: string, totalCount: number): KnowledgeChestSpec {
  const slug = slugifySubject(subject);
  return {
    id: `chest:${slug}:complete`,
    subject,
    requiredCount: Math.max(1, totalCount),
    xp: COMPLETE_CHEST_REWARD.xp,
    coins: COMPLETE_CHEST_REWARD.coins,
    kind: "complete",
    label: `Rương hoàn thành môn ${subject}`,
  };
}

export function getChestStatus(
  completedCount: number,
  requiredCount: number,
  rewardedLessonIds: string[] | undefined,
  chestId: string
): KnowledgeChestStatus {
  if (Array.isArray(rewardedLessonIds) && rewardedLessonIds.includes(chestId)) {
    return "claimed";
  }
  if (requiredCount > 0 && completedCount >= requiredCount) {
    return "ready";
  }
  return "locked";
}

export function computeChestClaimUpdate(
  progress: UserProgress,
  spec: KnowledgeChestSpec
): {
  alreadyClaimed: boolean;
  nextProgress: UserProgress;
  xpAwarded: number;
  coinsAwarded: number;
} {
  const existing = Array.isArray(progress.rewardedLessonIds) ? progress.rewardedLessonIds : [];
  if (existing.includes(spec.id)) {
    return {
      alreadyClaimed: true,
      nextProgress: progress,
      xpAwarded: 0,
      coinsAwarded: 0,
    };
  }

  const nextRewarded = [...existing, spec.id];
  return {
    alreadyClaimed: false,
    nextProgress: {
      ...progress,
      points: (progress.points || 0) + spec.xp,
      coins: (progress.coins || 0) + spec.coins,
      rewardedLessonIds: nextRewarded,
    },
    xpAwarded: spec.xp,
    coinsAwarded: spec.coins,
  };
}

/** Local start of the current ISO week (Monday 00:00:00.000). */
export function getWeekStartDate(now: Date = new Date()): Date {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const day = start.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  start.setDate(start.getDate() + diffToMonday);
  return start;
}

export function getLocalDateKeyForDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function loadNodeCompletionTimestamps(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(WEEKLY_NODE_COMPLETIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

export function recordNodeCompletionTimestamp(id: string, completed: boolean, now: Date = new Date()): Record<string, string> {
  const current = loadNodeCompletionTimestamps();
  if (completed) {
    current[id] = now.toISOString();
  } else {
    delete current[id];
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(WEEKLY_NODE_COMPLETIONS_KEY, JSON.stringify(current));
    } catch {
      // ignore storage errors
    }
  }
  return current;
}

/**
 * Counts lessons/nodes completed during the current calendar week (Monday 00:00 -> now/Sunday 23:59).
 * Prevents all-time historical completions from inflating the weekly goal counter.
 */
export function countLessonsCompletedThisWeek(
  lessons: Array<Pick<Lesson, "id" | "completed" | "completedAt">>,
  nodeCompletionTimestamps: Record<string, string> = {},
  now: Date = new Date()
): number {
  const weekStart = getWeekStartDate(now);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);
  const startMs = weekStart.getTime();
  const endMs = weekEnd.getTime();

  const countedIds = new Set<string>();

  for (const lesson of lessons) {
    if (!lesson.completed || !lesson.completedAt) continue;
    const ts = Date.parse(lesson.completedAt);
    if (Number.isFinite(ts) && ts >= startMs && ts < endMs) {
      countedIds.add(lesson.id);
    }
  }

  for (const [key, iso] of Object.entries(nodeCompletionTimestamps)) {
    if (countedIds.has(key)) continue;
    const ts = Date.parse(iso);
    if (Number.isFinite(ts) && ts >= startMs && ts < endMs) {
      countedIds.add(key);
    }
  }

  return countedIds.size;
}

export function countCompletionsOnDate(
  lessons: Array<Pick<Lesson, "id" | "completed" | "completedAt">>,
  targetDateKey: string,
  nodeCompletionTimestamps: Record<string, string> = {}
): number {
  const counted = new Set<string>();

  for (const lesson of lessons) {
    if (!lesson.completed || !lesson.completedAt) continue;
    const d = new Date(lesson.completedAt);
    if (!Number.isNaN(d.getTime()) && getLocalDateKeyForDate(d) === targetDateKey) {
      counted.add(lesson.id);
    }
  }

  for (const [key, iso] of Object.entries(nodeCompletionTimestamps)) {
    if (counted.has(key)) continue;
    const d = new Date(iso);
    if (!Number.isNaN(d.getTime()) && getLocalDateKeyForDate(d) === targetDateKey) {
      counted.add(key);
    }
  }

  return counted.size;
}

export const VERIFIED_STUDY_IDS_KEY = "smart_study_verified_study_ids_v1";
export const MIN_LESSON_READ_SECONDS = 8;

export function loadVerifiedStudyIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(VERIFIED_STUDY_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export function markStudyVerified(
  ids: Array<string | undefined | null>,
  existingIds?: readonly string[]
): string[] {
  const base = existingIds ? [...existingIds] : loadVerifiedStudyIds();
  const nextSet = new Set(base);
  for (const raw of ids) {
    if (typeof raw === "string" && raw.trim().length > 0) {
      nextSet.add(raw.trim());
    }
  }
  const merged = Array.from(nextSet);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(VERIFIED_STUDY_IDS_KEY, JSON.stringify(merged));
    } catch {
      // ignore storage errors
    }
  }
  return merged;
}

export function isStudyVerified(
  verifiedIds: readonly string[] | undefined,
  candidateIds: Array<string | undefined | null>
): boolean {
  if (!Array.isArray(verifiedIds) || verifiedIds.length === 0) return false;
  const set = new Set(verifiedIds);
  return candidateIds.some((id) => typeof id === "string" && id.trim().length > 0 && set.has(id.trim()));
}

export function canMarkAsCompleted(opts: {
  alreadyCompleted?: boolean;
  verifiedIds?: readonly string[];
  candidateIds: Array<string | undefined | null>;
}): boolean {
  if (opts.alreadyCompleted) return true;
  return isStudyVerified(opts.verifiedIds, opts.candidateIds);
}

export function isLessonReadReady(opts: {
  elapsedSeconds: number;
  scrollRatio: number;
  hasShortContent: boolean;
  finishedAudio?: boolean;
  minSeconds?: number;
}): boolean {
  if (opts.finishedAudio) return true;
  const minSec = opts.minSeconds ?? MIN_LESSON_READ_SECONDS;
  if (opts.elapsedSeconds < minSec) return false;
  return opts.hasShortContent || opts.scrollRatio >= 0.85;
}

