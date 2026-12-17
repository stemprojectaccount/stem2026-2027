import type { Lesson, UserProgress } from "../types";
import { levelFromXp } from "./levels";

export const LAST_SYNCED_UID_KEY = "smart_study_last_uid_v1";

/** LocalStorage keys belonging to a specific user session (purged on Logout / Account Switch). */
export const ACCOUNT_SCOPED_STORAGE_KEYS: readonly string[] = [
  "smart_study_progress_v2",
  "smart_study_lessons_v2",
  "smart_study_quiz_history_v1",
  "smart_study_quiz_history_v2",
  "smart_study_daily_quests_v2",
  "smart_study_custom_avatar_data_v1",
  "smart_study_avatar_idx_v2",
  "smart_study_mascot_outfit",
  "smart_study_unlocked_outfits",
  "smart_study_user_grade",
  "smart_study_nickname_v2",
  "smart_study_flashcards_v1",
  "smart_study_flashcards_v2",
];

/**
 * Safely parse JSON from localStorage or network strings.
 * Returns `fallback` instead of throwing when data is missing, truncated, or corrupted.
 */
export function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw || typeof raw !== "string") return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}

function safeNonNegInt(val: unknown, fallback = 0): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.floor(n);
}

function safeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of val) {
    if (typeof item === "string" && item.trim()) {
      const clean = item.trim();
      if (!seen.has(clean)) {
        seen.add(clean);
        out.push(clean);
      }
    }
  }
  return out;
}

/** Local calendar date string `YYYY-MM-DD` (immune to UTC midnight shifts). */
export function getLocalDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Compute exact whole-day difference between two `YYYY-MM-DD` local dates.
 * Uses local noon (12:00) to avoid DST 23h/25h edge cases.
 */
export function diffLocalCalendarDays(earlierYmd: string, laterYmd: string): number {
  const parse = (ymd: string): number | null => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd.trim());
    if (!m) return null;
    const year = Number(m[1]);
    const month = Number(m[2]) - 1;
    const day = Number(m[3]);
    const dt = new Date(year, month, day, 12, 0, 0, 0);
    return Number.isNaN(dt.getTime()) ? null : dt.getTime();
  };
  const a = parse(earlierYmd);
  const b = parse(laterYmd);
  if (a === null || b === null) return 0;
  return Math.round((b - a) / 86_400_000);
}

/**
 * Compute the next streak when the student completes a real study activity today.
 * - First study ever -> streak = max(1, current)
 * - Same local calendar day -> keeps current streak (at least 1), never double-counts
 * - Consecutive local calendar day (diff === 1) -> increments by 1
 * - Missed >= 1 full calendar day (diff >= 2) -> resets to 1
 */
export function computeNextStreak(
  currentStreak: number,
  lastActive: string | null | undefined,
  now: Date = new Date()
): { streak: number; lastActive: string } {
  const today = getLocalDateKey(now);
  const safeCurrent = safeNonNegInt(currentStreak, 0);
  if (!lastActive) {
    return { streak: Math.max(1, safeCurrent), lastActive: today };
  }
  const diff = diffLocalCalendarDays(lastActive, today);
  if (diff <= 0) {
    return { streak: Math.max(1, safeCurrent), lastActive: today };
  }
  if (diff === 1) {
    return { streak: safeCurrent + 1, lastActive: today };
  }
  return { streak: 1, lastActive: today };
}

export function createDefaultProgress(): UserProgress {
  return {
    points: 0,
    level: 1,
    streak: 0,
    lastActive: null,
    lessonsCompletedCount: 0,
    testsTakenCount: 0,
    coins: 0,
    equippedOutfit: "default",
    unlockedOutfits: ["default"],
    grade: "Lớp 6",
    displayName: "Học sinh SmartStudy",
    school: "THCS Trưng Vương",
    bio: "Học tập là hạt giống của ngày mai • Quyết tâm đạt điểm 10!",
    titleBadge: "🌟 Thủ Khoa Tương Lai",
    avatarUrl: "mascot:0",
    completedNodeIds: [],
    rewardedLessonIds: [],
  };
}

/** Validate & repair a potentially corrupted/partial UserProgress object from storage or cloud. */
export function sanitizeProgress(raw: unknown): UserProgress {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;

  const points = safeNonNegInt(r.points, 0);
  const derivedLevel = levelFromXp(points);
  const unlocked = safeStringArray(r.unlockedOutfits);
  if (!unlocked.includes("default")) unlocked.unshift("default");

  const lastActive =
    typeof r.lastActive === "string" && /^\d{4}-\d{2}-\d{2}/.test(r.lastActive)
      ? r.lastActive.slice(0, 10)
      : null;

  return {
    points,
    level: Math.max(derivedLevel, safeNonNegInt(r.level, 1)),
    streak: safeNonNegInt(r.streak, 0),
    lastActive,
    lessonsCompletedCount: safeNonNegInt(r.lessonsCompletedCount, 0),
    testsTakenCount: safeNonNegInt(r.testsTakenCount, 0),
    coins: safeNonNegInt(r.coins, 0),
    equippedOutfit: typeof r.equippedOutfit === "string" && r.equippedOutfit ? r.equippedOutfit : base.equippedOutfit,
    unlockedOutfits: unlocked,
    grade: typeof r.grade === "string" && r.grade ? r.grade : base.grade,
    school: typeof r.school === "string" && r.school ? r.school : base.school,
    displayName: typeof r.displayName === "string" && r.displayName.trim() ? r.displayName : base.displayName,
    nickname: typeof r.nickname === "string" ? r.nickname : undefined,
    avatarUrl: typeof r.avatarUrl === "string" && r.avatarUrl ? r.avatarUrl : base.avatarUrl,
    avatarPresetId: typeof r.avatarPresetId === "string" ? r.avatarPresetId : undefined,
    bio: typeof r.bio === "string" && r.bio ? r.bio : base.bio,
    titleBadge: typeof r.titleBadge === "string" && r.titleBadge ? r.titleBadge : base.titleBadge,
    completedNodeIds: safeStringArray(r.completedNodeIds),
    rewardedLessonIds: safeStringArray(r.rewardedLessonIds),
  };
}

/** Validate & repair a potentially corrupted lessons array from localStorage or Firestore. */
export function sanitizeLessons(raw: unknown): Lesson[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Lesson[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const l = item as Record<string, unknown>;
    if (typeof l.id !== "string" || !l.id.trim() || typeof l.title !== "string") continue;
    if (seen.has(l.id)) continue;
    seen.add(l.id);
    out.push({
      ...(l as unknown as Lesson),
      id: l.id,
      title: l.title,
      bookName: typeof l.bookName === "string" ? l.bookName : "Môn học khác",
      grade: typeof l.grade === "string" ? l.grade : "Lớp 6",
      topic: typeof l.topic === "string" ? l.topic : "",
      content: typeof l.content === "string" ? l.content : "",
      notes: typeof l.notes === "string" ? l.notes : "",
      completed: Boolean(l.completed),
    });
  }
  return out;
}

/**
 * Merge Guest local lessons with Cloud lessons on Guest -> Account upgrade.
 * Keeps union of all lessons by ID, preserves `completed: a.completed || b.completed`,
 * and retains whichever notes are longer/richer.
 */
export function mergeGuestAndCloudLessons(guestLessons: Lesson[], cloudLessons: Lesson[]): Lesson[] {
  const byId = new Map<string, Lesson>();
  for (const c of sanitizeLessons(cloudLessons)) {
    byId.set(c.id, c);
  }
  for (const g of sanitizeLessons(guestLessons)) {
    const existing = byId.get(g.id);
    if (!existing) {
      byId.set(g.id, g);
    } else {
      const completed = Boolean(existing.completed || g.completed);
      const notes = (g.notes?.length || 0) > (existing.notes?.length || 0) ? g.notes : existing.notes;
      byId.set(g.id, {
        ...existing,
        completed,
        completedAt: existing.completedAt || g.completedAt,
        notes,
        pinned: Boolean(existing.pinned || g.pinned),
      });
    }
  }
  return Array.from(byId.values());
}

/**
 * Merge Guest local progress into Cloud progress on Guest -> Account upgrade.
 * Never overwrites higher progress with zero; unions completedNodeIds, rewardedLessonIds & outfits.
 */
export function mergeGuestAndCloudProgress(guestRaw: UserProgress, cloudRaw: UserProgress): UserProgress {
  const guest = sanitizeProgress(guestRaw);
  const cloud = sanitizeProgress(cloudRaw);

  const points = Math.max(guest.points, cloud.points);
  const level = Math.max(levelFromXp(points), guest.level, cloud.level);
  const completedNodeIds = safeStringArray([...(cloud.completedNodeIds || []), ...(guest.completedNodeIds || [])]);
  const rewardedLessonIds = safeStringArray([...(cloud.rewardedLessonIds || []), ...(guest.rewardedLessonIds || [])]);
  const unlockedOutfits = safeStringArray([...(cloud.unlockedOutfits || []), ...(guest.unlockedOutfits || [])]);

  let lastActive = cloud.lastActive;
  if (guest.lastActive && (!lastActive || diffLocalCalendarDays(lastActive, guest.lastActive) > 0)) {
    lastActive = guest.lastActive;
  }

  return {
    ...cloud,
    points,
    level,
    streak: Math.max(guest.streak, cloud.streak),
    lastActive,
    lessonsCompletedCount: Math.max(guest.lessonsCompletedCount, cloud.lessonsCompletedCount),
    testsTakenCount: Math.max(guest.testsTakenCount, cloud.testsTakenCount),
    coins: Math.max(guest.coins, cloud.coins),
    unlockedOutfits,
    completedNodeIds,
    rewardedLessonIds,
  };
}

/** Clear all account-scoped localStorage caches on logout or account switch. */
export function purgeAccountScopedStorage(): void {
  try {
    for (const key of ACCOUNT_SCOPED_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }
    localStorage.removeItem(LAST_SYNCED_UID_KEY);
  } catch {
    // ignore storage errors in restricted/private environments
  }
}
