// Pure helpers & Firestore sync for Guest + Google learner usage telemetry and Admin User Reports.
import type { Lesson, UserProgress } from "../types";
import { getLocalDateKey, safeParseJson } from "./progressSafe";

export const ADMIN_REPORT_EMAIL = "pn9055162@gmail.com";

export const TELEMETRY_VISITOR_ID_KEY = "smart_study_telemetry_visitor_v1";
export const TELEMETRY_FIRST_SEEN_KEY = "smart_study_telemetry_first_seen_v1";
export const TELEMETRY_SESSIONS_COUNT_KEY = "smart_study_telemetry_sessions_v1";
export const TELEMETRY_TABS_VISITED_KEY = "smart_study_telemetry_tabs_v1";
export const TELEMETRY_LAST_SYNCED_HASH_KEY = "smart_study_telemetry_last_synced_hash_v1";
const TELEMETRY_SESSION_COUNTED_FLAG = "smart_study_telemetry_counted_session_v1";
const LAST_SYNCED_UID_STORAGE_KEY = "smart_study_last_uid_v1";

export type UsageAccountType = "guest" | "google";
export type UsageDeviceType = "mobile" | "tablet" | "desktop";

export interface UsageStatRecord {
  visitorId: string;
  accountType: UsageAccountType;
  uid: string;
  displayName: string;
  grade: string;
  deviceType: UsageDeviceType;
  points: number;
  coins: number;
  level: number;
  streak: number;
  lessonsCompletedCount: number;
  testsTakenCount: number;
  completedNodesCount: number;
  flashcardsCount: number;
  studyMinutesToday: number;
  weeklyMinutes: number;
  sessionsCount: number;
  activeTab: string;
  tabsVisited: string[];
  firstSeenAt: string;
  lastActiveAt: string;
  lastActiveDay: string;
  updatedAtMs: number;
  email?: string;
}

export interface UsageReportSummary {
  totalUsers: number;
  guestUsers: number;
  googleUsers: number;
  activeToday: number;
  activeLast7Days: number;
  totalLessonsCompleted: number;
  totalTestsTaken: number;
  totalCompletedNodes: number;
  totalPoints: number;
  totalStudyMinutesWeek: number;
  avgStreak: number;
  byGrade: Record<string, number>;
  byDevice: Record<UsageDeviceType, number>;
  topTabs: { tab: string; users: number }[];
}

export function isReportAdminEmail(email?: string | null): boolean {
  return (email || "").trim().toLowerCase() === ADMIN_REPORT_EMAIL;
}

function clampInt(value: unknown, maxVal: number, minVal = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return minVal;
  return Math.max(minVal, Math.min(maxVal, Math.floor(n)));
}

function clampStr(value: unknown, maxLen: number, fallback = ""): string {
  if (typeof value !== "string") return fallback.slice(0, maxLen);
  const trimmed = value.trim();
  return (trimmed || fallback).slice(0, maxLen);
}

function generateRandomToken(length: number): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => chars[b % chars.length]).join("");
  }
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function isValidVisitorIdFormat(id: string): boolean {
  return /^[a-zA-Z0-9_-]{16,64}$/.test(id);
}

/**
 * Returns deterministic `google_{uid}` for signed-in users or a persistent
 * high-entropy `guest_{random}` (24+ chars) stored in localStorage for guests.
 */
export function getOrCreateUsageVisitorId(uid?: string | null): string {
  const cleanUid = (uid || "").trim().replace(/[^a-zA-Z0-9_-]/g, "");
  if (cleanUid.length >= 6) {
    return `google_${cleanUid}`.slice(0, 64);
  }
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const saved = window.localStorage.getItem(TELEMETRY_VISITOR_ID_KEY);
      if (saved && /^guest_[a-zA-Z0-9_-]{10,58}$/.test(saved)) {
        return saved;
      }
      const generated = `guest_${generateRandomToken(20)}`;
      window.localStorage.setItem(TELEMETRY_VISITOR_ID_KEY, generated);
      return generated;
    }
  } catch {
    // private browsing fallback
  }
  return `guest_${generateRandomToken(20)}`;
}

export function getOrCreateFirstSeenIso(nowIso = new Date().toISOString()): string {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const saved = window.localStorage.getItem(TELEMETRY_FIRST_SEEN_KEY);
      if (saved && saved.length > 0 && saved.length <= 60) return saved;
      window.localStorage.setItem(TELEMETRY_FIRST_SEEN_KEY, nowIso);
      return nowIso;
    }
  } catch {}
  return nowIso;
}

export function readSessionsCount(): number {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return Math.max(1, clampInt(window.localStorage.getItem(TELEMETRY_SESSIONS_COUNT_KEY), 100000, 1));
    }
  } catch {}
  return 1;
}

export function incrementAndReadSessionsCount(): number {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const current = clampInt(window.localStorage.getItem(TELEMETRY_SESSIONS_COUNT_KEY), 100000, 0);
      const alreadyCounted = window.sessionStorage?.getItem(TELEMETRY_SESSION_COUNTED_FLAG) === "1";
      if (alreadyCounted && current > 0) return current;
      const next = Math.min(100000, current + 1);
      window.localStorage.setItem(TELEMETRY_SESSIONS_COUNT_KEY, String(next));
      try {
        window.sessionStorage?.setItem(TELEMETRY_SESSION_COUNTED_FLAG, "1");
      } catch {}
      return next;
    }
  } catch {}
  return 1;
}

export function readVisitedTabs(fallbackTab = "dashboard"): string[] {
  const cleanTab = clampStr(fallbackTab, 40, "dashboard");
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const prev = safeParseJson<unknown>(window.localStorage.getItem(TELEMETRY_TABS_VISITED_KEY), []);
      const list = Array.isArray(prev)
        ? prev.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((s) => s.slice(0, 40))
        : [];
      if (list.length > 0) {
        return list.includes(cleanTab) ? list.slice(-25) : [...list, cleanTab].slice(-25);
      }
    }
  } catch {}
  return [cleanTab];
}

export function recordVisitedTab(tab: string): string[] {
  const cleanTab = clampStr(tab, 40, "dashboard");
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const prev = safeParseJson<unknown>(window.localStorage.getItem(TELEMETRY_TABS_VISITED_KEY), []);
      const list = Array.isArray(prev)
        ? prev.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((s) => s.slice(0, 40))
        : [];
      if (!list.includes(cleanTab)) {
        list.push(cleanTab);
      }
      const bounded = list.slice(-25);
      window.localStorage.setItem(TELEMETRY_TABS_VISITED_KEY, JSON.stringify(bounded));
      return bounded;
    }
  } catch {}
  return [cleanTab];
}

export function detectDeviceType(width?: number): UsageDeviceType {
  const w = typeof width === "number" ? width : typeof window !== "undefined" ? window.innerWidth : 1280;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

export function readLocalStudyMetrics(now = new Date()): {
  flashcardsCount: number;
  weeklyMinutes: number;
  studyMinutesToday: number;
  quizHistoryCount: number;
} {
  let flashcardsCount = 0;
  let weeklyMinutes = 0;
  let studyMinutesToday = 0;
  let quizHistoryCount = 0;
  if (typeof window === "undefined" || !window.localStorage) {
    return { flashcardsCount, weeklyMinutes, studyMinutesToday, quizHistoryCount };
  }
  try {
    const fcRaw =
      window.localStorage.getItem("smart_study_flashcards_v2") ||
      window.localStorage.getItem("smart_study_flashcards_v1") ||
      window.localStorage.getItem("smart_study_flashcards");
    const fcParsed = safeParseJson<unknown>(fcRaw, []);
    if (Array.isArray(fcParsed)) flashcardsCount = fcParsed.length;
  } catch {}

  try {
    const qhRaw =
      window.localStorage.getItem("smart_study_quiz_history_v2") ||
      window.localStorage.getItem("smart_study_quiz_history_v1");
    const qhParsed = safeParseJson<unknown>(qhRaw, []);
    if (Array.isArray(qhParsed)) quizHistoryCount = qhParsed.length;
  } catch {}

  const todayKey = getLocalDateKey(now);

  try {
    const weeklyRaw = window.localStorage.getItem("smart_study_weekly_minutes_v1");
    const parsed = safeParseJson<unknown>(weeklyRaw, null);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const map = parsed as Record<string, unknown>;
      for (const [k, v] of Object.entries(map)) {
        const mins = clampInt(v, 1440, 0);
        weeklyMinutes += mins;
        if (k === todayKey) studyMinutesToday = mins;
      }
    } else if (typeof parsed === "number") {
      weeklyMinutes = clampInt(parsed, 10080, 0);
    }
  } catch {}

  try {
    // Real parentControls per-day usage seconds keys: "smartstudy_app_usage_v1:YYYY-MM-DD"
    let usageWeekMins = 0;
    let usageTodayMins = 0;
    for (let i = 0; i < 7; i++) {
      const dayKey = getLocalDateKey(new Date(now.getTime() - i * 86_400_000));
      const rawSec = window.localStorage.getItem(`smartstudy_app_usage_v1:${dayKey}`);
      const sec = rawSec ? Number(safeParseJson<number>(rawSec, 0)) || 0 : 0;
      const mins = Math.floor(Math.max(0, sec) / 60);
      usageWeekMins += mins;
      if (i === 0) usageTodayMins = mins;
    }
    if (usageTodayMins > studyMinutesToday) studyMinutesToday = usageTodayMins;
    if (usageWeekMins > weeklyMinutes) weeklyMinutes = usageWeekMins;
  } catch {}

  return {
    flashcardsCount: clampInt(flashcardsCount, 50000),
    weeklyMinutes: clampInt(weeklyMinutes, 10080),
    studyMinutesToday: clampInt(studyMinutesToday, 1440),
    quizHistoryCount: clampInt(quizHistoryCount, 50000),
  };
}

/** Rotates guest visitorId + firstSeenAt if an old guest doc ever hits a rule immutability mismatch. */
export function rotateGuestTelemetryIdentity(nowIso = new Date().toISOString()): {
  visitorId: string;
  firstSeenAt: string;
} {
  const visitorId = `guest_${generateRandomToken(20)}`;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(TELEMETRY_VISITOR_ID_KEY, visitorId);
      window.localStorage.setItem(TELEMETRY_FIRST_SEEN_KEY, nowIso);
      window.localStorage.removeItem(TELEMETRY_LAST_SYNCED_HASH_KEY);
    }
  } catch {}
  return { visitorId, firstSeenAt: nowIso };
}

/**
 * Checks synchronously (BEFORE App mount effects write SAMPLE_LESSONS or portal-seen flags)
 * whether this browser already holds saved Guest session data from a previous visit.
 * Returns false if this device belongs to a signed-in Google account (`smart_study_last_uid_v1`).
 */
export function hasExistingLocalGuestData(): boolean {
  if (typeof window === "undefined" || !window.localStorage) return false;
  try {
    const ls = window.localStorage;
    if (ls.getItem(LAST_SYNCED_UID_STORAGE_KEY)) return false;

    // Direct signals of prior guest visits/activity
    if (ls.getItem("smart_study_progress_v2") || ls.getItem("smart_study_progress")) return true;
    if (ls.getItem(TELEMETRY_VISITOR_ID_KEY)) return true;
    if (ls.getItem("smartstudy_guest_mode") === "true") return true;
    if (ls.getItem("smartstudy_portal_seen_v1") === "1") return true;
    if (ls.getItem("smart_study_nickname_v2") || ls.getItem("smart_study_user_grade")) return true;
    if (ls.getItem("smart_study_last_check_in") || ls.getItem("smart_study_daily_quests_v2")) return true;
    if (ls.getItem("smart_study_pk_wins_v2") || ls.getItem("smart_study_pk_losses_v2")) return true;
    if (ls.getItem("smart_study_weekly_minutes_v1")) return true;

    const arrayKeys = [
      "smart_study_quiz_history_v2",
      "smart_study_quiz_history_v1",
      "smart_study_flashcards_v2",
      "smart_study_flashcards_v1",
      "smart_study_flashcards",
      "eduquest_recent_history_v1",
      "smartstudy_ai_threads_v1",
      "smartstudy_notes_v1",
    ];
    for (const key of arrayKeys) {
      const parsed = safeParseJson<unknown>(ls.getItem(key), null);
      if (Array.isArray(parsed) && parsed.length > 0) return true;
    }

    // Completed or custom lessons saved locally
    const storedLessons = safeParseJson<unknown>(ls.getItem("smart_study_lessons_v2"), null);
    if (
      Array.isArray(storedLessons) &&
      storedLessons.some(
        (l: any) =>
          l &&
          (l.completed === true ||
            (Array.isArray(l.notes) && l.notes.length > 0) ||
            (typeof l.id === "string" && !l.id.startsWith("sample-")))
      )
    ) {
      return true;
    }

    // Any recorded app-usage seconds from earlier sessions ("smartstudy_app_usage_v1:YYYY-MM-DD")
    if (typeof ls.length === "number" && typeof ls.key === "function") {
      for (let i = 0; i < ls.length; i++) {
        const k = ls.key(i);
        if (k && k.startsWith("smartstudy_app_usage_v1:")) {
          const sec = Number(safeParseJson<number>(ls.getItem(k), 0)) || 0;
          if (sec > 0) return true;
        }
      }
    }
  } catch {}
  return false;
}

/**
 * Harvests EVERY locally persisted Guest learning artifact from localStorage
 * (progress v2/v1, nickname, grade, completed lessons, quiz history, flashcards,
 * usage minutes, AI chats, PK/games, recent tab history) into a Firestore-ready UsageStatRecord.
 */
export function extractLocalGuestSnapshot(now = new Date()): UsageStatRecord {
  const ls = typeof window !== "undefined" ? window.localStorage : null;

  const rawProg = safeParseJson<Record<string, unknown> | null>(
    ls?.getItem("smart_study_progress_v2") || ls?.getItem("smart_study_progress") || null,
    null
  );
  const progressObj = (rawProg && typeof rawProg === "object" ? rawProg : {}) as Partial<UserProgress>;

  const savedNickname = clampStr(ls?.getItem("smart_study_nickname_v2"), 100, "");
  const savedGrade = clampStr(ls?.getItem("smart_study_user_grade"), 30, "");
  const rawDisplayName = clampStr(progressObj.displayName, 100, "");
  const resolvedDisplayName =
    rawDisplayName && rawDisplayName !== "Học sinh Smile" && rawDisplayName !== "Học sinh SmartStudy"
      ? rawDisplayName
      : savedNickname || rawDisplayName || "Khách Smile";
  const resolvedGrade = clampStr(progressObj.grade, 30, "") || savedGrade || "Lớp 6";

  const rawLessons = safeParseJson<unknown>(ls?.getItem("smart_study_lessons_v2") || null, []);
  const lessons = Array.isArray(rawLessons) ? (rawLessons as Lesson[]) : [];

  const metrics = readLocalStudyMetrics(now);

  // Reconstruct visited tabs from historical localStorage footprints (even from visits before telemetry existed)
  const inferredTabs = new Set<string>(readVisitedTabs("dashboard"));
  const savedActiveTab = clampStr(ls?.getItem("eduquest_active_tab"), 40, "dashboard");
  inferredTabs.add(savedActiveTab);

  const recentHistory = safeParseJson<unknown>(ls?.getItem("eduquest_recent_history_v1") || null, []);
  if (Array.isArray(recentHistory)) {
    for (const item of recentHistory) {
      if (item && typeof (item as { tabId?: unknown }).tabId === "string") {
        inferredTabs.add(clampStr((item as { tabId: string }).tabId, 40, "dashboard"));
      }
    }
  }

  const aiThreads = safeParseJson<unknown>(ls?.getItem("smartstudy_ai_threads_v1") || null, []);
  if (Array.isArray(aiThreads) && aiThreads.length > 0) inferredTabs.add("ai-chat");
  if (metrics.quizHistoryCount > 0 || (progressObj.testsTakenCount || 0) > 0) inferredTabs.add("quiz");
  if (metrics.flashcardsCount > 0) inferredTabs.add("flashcards");
  if ((progressObj.completedNodeIds?.length || 0) > 0) inferredTabs.add("knowledge-map");
  if (ls?.getItem("smart_study_pk_wins_v2") || ls?.getItem("smart_study_pk_losses_v2")) inferredTabs.add("pk");
  if (lessons.some((l) => Boolean(l?.completed))) inferredTabs.add("lessons");

  // Persist inferred tabs so subsequent syncs retain historical tabs
  try {
    if (ls) {
      ls.setItem(TELEMETRY_TABS_VISITED_KEY, JSON.stringify(Array.from(inferredTabs).slice(0, 25)));
    }
  } catch {}

  // Derive earliest firstSeenAt from saved progress.lastActive if no TELEMETRY_FIRST_SEEN_KEY exists yet
  let fallbackFirstSeenIso = now.toISOString();
  if (typeof progressObj.lastActive === "string" && /^\d{4}-\d{2}-\d{2}$/.test(progressObj.lastActive)) {
    const parsedDay = Date.parse(`${progressObj.lastActive}T00:00:00.000Z`);
    if (Number.isFinite(parsedDay) && parsedDay > 0 && parsedDay < now.getTime()) {
      fallbackFirstSeenIso = new Date(parsedDay).toISOString();
    }
  }

  return buildUsageStatPayload({
    visitorId: getOrCreateUsageVisitorId(null),
    accountType: "guest",
    uid: "",
    progress: {
      ...progressObj,
      displayName: resolvedDisplayName,
      grade: resolvedGrade,
      testsTakenCount: Math.max(clampInt(progressObj.testsTakenCount, 50000), metrics.quizHistoryCount),
    },
    lessons,
    activeTab: savedActiveTab,
    tabsVisited: Array.from(inferredTabs),
    deviceType: detectDeviceType(),
    flashcardsCount: metrics.flashcardsCount,
    studyMinutesToday: metrics.studyMinutesToday,
    weeklyMinutes: metrics.weeklyMinutes,
    sessionsCount: Math.max(1, incrementAndReadSessionsCount()),
    firstSeenAt: getOrCreateFirstSeenIso(fallbackFirstSeenIso),
    now,
  });
}

export interface BuildUsageStatInput {
  visitorId: string;
  accountType: UsageAccountType;
  uid?: string | null;
  progress: Partial<UserProgress>;
  lessons?: Lesson[];
  activeTab: string;
  tabsVisited?: string[];
  deviceType?: UsageDeviceType;
  flashcardsCount?: number;
  studyMinutesToday?: number;
  weeklyMinutes?: number;
  sessionsCount?: number;
  firstSeenAt?: string;
  now?: Date;
}

/**
 * Produces a strictly sanitized UsageStatRecord that matches firebase-blueprint.json
 * and passes every Firestore Security Rule constraint.
 */
export function buildUsageStatPayload(input: BuildUsageStatInput): UsageStatRecord {
  const now = input.now || new Date();
  const nowIso = now.toISOString();
  const cleanUid = input.accountType === "google" ? clampStr(input.uid || "", 128, "") : "";
  const safeVisitorId =
    input.accountType === "google" && cleanUid
      ? `google_${cleanUid.replace(/[^a-zA-Z0-9_-]/g, "")}`.slice(0, 64)
      : /^guest_[a-zA-Z0-9_-]{10,58}$/.test(input.visitorId)
      ? input.visitorId
      : `guest_${generateRandomToken(20)}`;

  const completedLessonsFromArray = Array.isArray(input.lessons)
    ? input.lessons.filter((l) => Boolean(l?.completed)).length
    : 0;
  const lessonsCompletedCount = Math.max(
    clampInt(input.progress.lessonsCompletedCount, 50000),
    clampInt(completedLessonsFromArray, 50000)
  );

  const tabsRaw = Array.isArray(input.tabsVisited) ? input.tabsVisited : [input.activeTab];
  const tabsVisited = Array.from(
    new Set(
      tabsRaw
        .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
        .map((t) => t.trim().slice(0, 40))
    )
  ).slice(0, 25);

  const fallbackName = input.accountType === "guest" ? "Khách Smile" : "Học sinh Smile";

  return {
    visitorId: safeVisitorId,
    accountType: input.accountType,
    uid: cleanUid,
    displayName: clampStr(input.progress.displayName, 100, fallbackName),
    grade: clampStr(input.progress.grade, 30, "Lớp 6"),
    deviceType: input.deviceType || detectDeviceType(),
    points: clampInt(input.progress.points, 10000000),
    coins: clampInt(input.progress.coins, 10000000),
    level: clampInt(input.progress.level ?? 1, 500, 1),
    streak: clampInt(input.progress.streak, 10000),
    lessonsCompletedCount,
    testsTakenCount: clampInt(input.progress.testsTakenCount, 50000),
    completedNodesCount: clampInt(input.progress.completedNodeIds?.length ?? 0, 50000),
    flashcardsCount: clampInt(input.flashcardsCount ?? 0, 50000),
    studyMinutesToday: clampInt(input.studyMinutesToday ?? 0, 1440),
    weeklyMinutes: clampInt(input.weeklyMinutes ?? 0, 10080),
    sessionsCount: clampInt(input.sessionsCount ?? 1, 100000, 1),
    activeTab: clampStr(input.activeTab, 60, "dashboard"),
    tabsVisited,
    firstSeenAt: clampStr(input.firstSeenAt, 60, nowIso),
    lastActiveAt: nowIso.slice(0, 60),
    lastActiveDay: getLocalDateKey(now).slice(0, 20),
    updatedAtMs: clampInt(now.getTime(), 9999999999999),
  };
}

/**
 * Merges records from `/usageStats` (guests + synced Google users) with legacy `/users`
 * documents so Google users who signed in previously are never missed or double-counted.
 */
export function mergeUsageAndLegacyUserRecords(
  usageRecords: UsageStatRecord[],
  legacyUsers: Array<{ id: string; data: Record<string, unknown> }>
): UsageStatRecord[] {
  const byKey = new Map<string, UsageStatRecord>();
  const seenUids = new Set<string>();

  for (const rec of usageRecords) {
    if (!rec || !rec.visitorId) continue;
    byKey.set(rec.visitorId, rec);
    if (rec.accountType === "google" && rec.uid) {
      seenUids.add(rec.uid);
    }
  }

  for (const legacy of legacyUsers) {
    const uid = clampStr(legacy.data.uid || legacy.id, 128, "");
    if (!uid) continue;
    const googleVisitorId = `google_${uid.replace(/[^a-zA-Z0-9_-]/g, "")}`.slice(0, 64);
    const email = typeof legacy.data.email === "string" ? legacy.data.email : undefined;

    if (seenUids.has(uid) || byKey.has(googleVisitorId)) {
      // Attach email to existing UsageStat record for admin visibility
      const existing = byKey.get(googleVisitorId);
      if (existing && email && !existing.email) {
        byKey.set(googleVisitorId, { ...existing, email });
      }
      continue;
    }

    const prog = (legacy.data.progress && typeof legacy.data.progress === "object"
      ? (legacy.data.progress as Partial<UserProgress>)
      : {}) as Partial<UserProgress>;
    const lessonsArr = Array.isArray(legacy.data.lessons) ? (legacy.data.lessons as Lesson[]) : [];
    const updatedIso = clampStr(legacy.data.updatedAt || legacy.data.createdAt, 60, new Date(0).toISOString());
    const parsedTime = Date.parse(updatedIso);
    const updatedMs = Number.isFinite(parsedTime) && parsedTime > 0 ? parsedTime : 0;

    const converted: UsageStatRecord = {
      visitorId: googleVisitorId,
      accountType: "google",
      uid,
      email,
      displayName: clampStr(legacy.data.displayName || prog.displayName, 100, "Học sinh Smile"),
      grade: clampStr(legacy.data.grade || prog.grade, 30, "Lớp 6"),
      deviceType: "desktop",
      points: clampInt(prog.points, 10000000),
      coins: clampInt(prog.coins, 10000000),
      level: clampInt(prog.level ?? 1, 500, 1),
      streak: clampInt(prog.streak, 10000),
      lessonsCompletedCount: Math.max(
        clampInt(prog.lessonsCompletedCount, 50000),
        lessonsArr.filter((l) => Boolean(l?.completed)).length
      ),
      testsTakenCount: clampInt(prog.testsTakenCount, 50000),
      completedNodesCount: clampInt(prog.completedNodeIds?.length ?? 0, 50000),
      flashcardsCount: 0,
      studyMinutesToday: 0,
      weeklyMinutes: 0,
      sessionsCount: 1,
      activeTab: "dashboard",
      tabsVisited: ["dashboard"],
      firstSeenAt: clampStr(legacy.data.createdAt || updatedIso, 60, updatedIso),
      lastActiveAt: updatedIso,
      lastActiveDay: clampStr(prog.lastActive || (updatedIso.length >= 10 ? updatedIso.slice(0, 10) : ""), 20, ""),
      updatedAtMs: updatedMs,
    };

    byKey.set(googleVisitorId, converted);
  }

  return Array.from(byKey.values()).sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
}

export function aggregateUsageReport(records: UsageStatRecord[], now = new Date()): UsageReportSummary {
  const todayKey = getLocalDateKey(now);
  const sevenDaysAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;

  let guestUsers = 0;
  let googleUsers = 0;
  let activeToday = 0;
  let activeLast7Days = 0;
  let totalLessonsCompleted = 0;
  let totalTestsTaken = 0;
  let totalCompletedNodes = 0;
  let totalPoints = 0;
  let totalStudyMinutesWeek = 0;
  let totalStreak = 0;

  const byGrade: Record<string, number> = {};
  const byDevice: Record<UsageDeviceType, number> = { mobile: 0, tablet: 0, desktop: 0 };
  const tabCounts: Record<string, number> = {};

  for (const r of records) {
    if (r.accountType === "guest") guestUsers++;
    else googleUsers++;

    if (r.lastActiveDay === todayKey) activeToday++;
    if ((r.updatedAtMs || 0) >= sevenDaysAgoMs) activeLast7Days++;

    totalLessonsCompleted += r.lessonsCompletedCount || 0;
    totalTestsTaken += r.testsTakenCount || 0;
    totalCompletedNodes += r.completedNodesCount || 0;
    totalPoints += r.points || 0;
    totalStudyMinutesWeek += r.weeklyMinutes || 0;
    totalStreak += r.streak || 0;

    const gradeKey = r.grade || "Khác";
    byGrade[gradeKey] = (byGrade[gradeKey] || 0) + 1;

    const dev: UsageDeviceType =
      r.deviceType === "mobile" || r.deviceType === "tablet" ? r.deviceType : "desktop";
    byDevice[dev] = (byDevice[dev] || 0) + 1;

    const uniqueTabs = new Set<string>([...(r.tabsVisited || []), r.activeTab].filter(Boolean));
    for (const t of uniqueTabs) {
      tabCounts[t] = (tabCounts[t] || 0) + 1;
    }
  }

  const topTabs = Object.entries(tabCounts)
    .map(([tab, users]) => ({ tab, users }))
    .sort((a, b) => b.users - a.users)
    .slice(0, 8);

  return {
    totalUsers: records.length,
    guestUsers,
    googleUsers,
    activeToday,
    activeLast7Days,
    totalLessonsCompleted,
    totalTestsTaken,
    totalCompletedNodes,
    totalPoints,
    totalStudyMinutesWeek,
    avgStreak: records.length > 0 ? Number((totalStreak / records.length).toFixed(1)) : 0,
    byGrade,
    byDevice,
    topTabs,
  };
}

function escapeCsvCell(value: unknown): string {
  const raw = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/** Generates Excel-friendly UTF-8 BOM CSV with Vietnamese headers and formula-injection guard. */
export function usageRecordsToCsv(records: UsageStatRecord[]): string {
  const headers = [
    "STT",
    "Mã người dùng",
    "Loại tài khoản",
    "Tên hiển thị",
    "Email",
    "Khối lớp",
    "Thiết bị",
    "Điểm XP",
    "Xu",
    "Cấp độ",
    "Chuỗi ngày",
    "Bài đã học",
    "Đề trắc nghiệm",
    "Chặng Bản đồ tri thức",
    "Flashcard",
    "Phút hôm nay",
    "Phút trong tuần",
    "Số phiên học",
    "Mục đang dùng",
    "Các tính năng đã dùng",
    "Lần đầu truy cập",
    "Hoạt động gần nhất",
  ];

  const rows = records.map((r, idx) =>
    [
      idx + 1,
      r.visitorId,
      r.accountType === "guest" ? "Tài khoản khách" : "Tài khoản Google",
      r.displayName,
      r.email || "",
      r.grade,
      r.deviceType === "mobile" ? "Điện thoại" : r.deviceType === "tablet" ? "Máy tính bảng" : "Máy tính",
      r.points,
      r.coins,
      r.level,
      r.streak,
      r.lessonsCompletedCount,
      r.testsTakenCount,
      r.completedNodesCount,
      r.flashcardsCount,
      r.studyMinutesToday,
      r.weeklyMinutes,
      r.sessionsCount,
      r.activeTab,
      (r.tabsVisited || []).join("; "),
      r.firstSeenAt,
      r.lastActiveAt,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  return `\uFEFF${headers.map(escapeCsvCell).join(",")}\r\n${rows.join("\r\n")}`;
}
