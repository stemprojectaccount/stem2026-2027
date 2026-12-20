// Firestore sync and Admin Report loader for /usageStats and /users.
import { collection, doc, getDoc, getDocs, limit, query, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import {
  OperationType,
  checkIsQuotaExhausted,
  handleFirestoreError,
  isFirestoreQuotaError,
  markQuotaExhausted,
} from "./firestoreError";
import {
  TELEMETRY_LAST_SYNCED_HASH_KEY,
  mergeUsageAndLegacyUserRecords,
  rotateGuestTelemetryIdentity,
  type UsageStatRecord,
} from "./usageTelemetry";

let lastSyncedFingerprint = (() => {
  try {
    return typeof window !== "undefined" ? window.localStorage?.getItem(TELEMETRY_LAST_SYNCED_HASH_KEY) || "" : "";
  } catch {
    return "";
  }
})();
const resolvedGoogleFirstSeenCache = new Map<string, string>();

function rememberSyncedFingerprint(fingerprint: string) {
  lastSyncedFingerprint = fingerprint;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(TELEMETRY_LAST_SYNCED_HASH_KEY, fingerprint);
    }
  } catch {}
}

function getTelemetryFingerprint(rec: UsageStatRecord): string {
  return JSON.stringify({
    visitorId: rec.visitorId,
    accountType: rec.accountType,
    uid: rec.uid,
    displayName: rec.displayName,
    grade: rec.grade,
    deviceType: rec.deviceType,
    points: rec.points,
    coins: rec.coins,
    level: rec.level,
    streak: rec.streak,
    lessonsCompletedCount: rec.lessonsCompletedCount,
    testsTakenCount: rec.testsTakenCount,
    completedNodesCount: rec.completedNodesCount,
    flashcardsCount: rec.flashcardsCount,
    studyMinutesToday: rec.studyMinutesToday,
    weeklyMinutes: rec.weeklyMinutes,
    sessionsCount: rec.sessionsCount,
    activeTab: rec.activeTab,
    tabsVisited: rec.tabsVisited,
    lastActiveDay: rec.lastActiveDay,
  });
}

function toStrictFirestoreDoc(rec: UsageStatRecord): Omit<UsageStatRecord, "email"> {
  return {
    visitorId: rec.visitorId,
    accountType: rec.accountType,
    uid: rec.uid,
    displayName: rec.displayName,
    grade: rec.grade,
    deviceType: rec.deviceType,
    points: rec.points,
    coins: rec.coins,
    level: rec.level,
    streak: rec.streak,
    lessonsCompletedCount: rec.lessonsCompletedCount,
    testsTakenCount: rec.testsTakenCount,
    completedNodesCount: rec.completedNodesCount,
    flashcardsCount: rec.flashcardsCount,
    studyMinutesToday: rec.studyMinutesToday,
    weeklyMinutes: rec.weeklyMinutes,
    sessionsCount: rec.sessionsCount,
    activeTab: rec.activeTab,
    tabsVisited: rec.tabsVisited,
    firstSeenAt: rec.firstSeenAt,
    lastActiveAt: rec.lastActiveAt,
    lastActiveDay: rec.lastActiveDay,
    updatedAtMs: rec.updatedAtMs,
  };
}

/**
 * Syncs the current Guest or Google learner's local progress summary to Firestore `/usageStats/{visitorId}`.
 * Persists the last confirmed fingerprint in localStorage so interrupted or offline visits always retry
 * immediately on the next open.
 */
export async function syncUsageTelemetryToCloud(
  record: UsageStatRecord,
  options?: { force?: boolean }
): Promise<boolean> {
  if (checkIsQuotaExhausted()) return false;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return false;

  const fingerprint = getTelemetryFingerprint(record);
  if (!options?.force && fingerprint === lastSyncedFingerprint) {
    return true;
  }

  const docPath = `usageStats/${record.visitorId}`;
  const docRef = doc(db, "usageStats", record.visitorId);

  try {
    let payload = toStrictFirestoreDoc(record);

    // For Google users on a second device, preserve existing firstSeenAt so rules immutability holds.
    if (record.accountType === "google") {
      let cachedFirstSeen = resolvedGoogleFirstSeenCache.get(record.visitorId);
      if (!cachedFirstSeen) {
        const snap = await getDoc(docRef);
        if (snap.exists() && typeof snap.data()?.firstSeenAt === "string") {
          cachedFirstSeen = snap.data().firstSeenAt;
          resolvedGoogleFirstSeenCache.set(record.visitorId, cachedFirstSeen);
        } else {
          resolvedGoogleFirstSeenCache.set(record.visitorId, payload.firstSeenAt);
        }
      }
      if (cachedFirstSeen) {
        payload = { ...payload, firstSeenAt: cachedFirstSeen };
      }
    }

    await setDoc(docRef, payload, { merge: true });
    rememberSyncedFingerprint(fingerprint);
    return true;
  } catch (err) {
    if (isFirestoreQuotaError(err)) {
      markQuotaExhausted();
      return false;
    }

    // Self-heal if a guest browser lost/mismatched its local firstSeenAt against an existing doc:
    // mint a fresh guest visitorId once and create a clean doc so local data is never stranded.
    const errCode = (err as { code?: string })?.code || "";
    if (record.accountType === "guest" && errCode === "permission-denied") {
      try {
        const fresh = rotateGuestTelemetryIdentity(record.firstSeenAt || new Date().toISOString());
        const recoveredRecord: UsageStatRecord = {
          ...record,
          visitorId: fresh.visitorId,
          firstSeenAt: fresh.firstSeenAt,
        };
        await setDoc(doc(db, "usageStats", fresh.visitorId), toStrictFirestoreDoc(recoveredRecord), { merge: true });
        rememberSyncedFingerprint(getTelemetryFingerprint(recoveredRecord));
        return true;
      } catch (retryErr) {
        handleFirestoreError(retryErr, OperationType.WRITE, docPath);
        return false;
      }
    }

    handleFirestoreError(err, OperationType.WRITE, docPath);
    return false;
  }
}

export interface AdminReportFetchResult {
  records: UsageStatRecord[];
  usageStatsCount: number;
  legacyUsersCount: number;
  fetchedAt: Date;
}

/**
 * Admin-only loader: reads bounded snapshots of `/usageStats` (Guests + Google)
 * and `/users` (existing Google accounts) and merges them without duplicates.
 */
export async function fetchAdminUsageReport(maxDocs = 500): Promise<AdminReportFetchResult> {
  if (checkIsQuotaExhausted()) {
    throw new Error("Firestore đã đạt hạn mức miễn phí hôm nay. Vui lòng thử lại sau hoặc dùng dữ liệu cục bộ.");
  }

  const [usageSnap, usersSnap] = await Promise.all([
    getDocs(query(collection(db, "usageStats"), limit(maxDocs))).catch((err) => {
      handleFirestoreError(err, OperationType.LIST, "usageStats");
      throw err;
    }),
    getDocs(query(collection(db, "users"), limit(maxDocs))).catch((err) => {
      handleFirestoreError(err, OperationType.LIST, "users");
      return null;
    }),
  ]);

  const usageRecords: UsageStatRecord[] = usageSnap.docs.map((d) => {
    const raw = d.data() as Partial<UsageStatRecord>;
    return {
      visitorId: raw.visitorId || d.id,
      accountType: raw.accountType === "google" ? "google" : "guest",
      uid: typeof raw.uid === "string" ? raw.uid : "",
      displayName: typeof raw.displayName === "string" ? raw.displayName : "Khách Smile",
      grade: typeof raw.grade === "string" ? raw.grade : "Lớp 6",
      deviceType: raw.deviceType === "mobile" || raw.deviceType === "tablet" ? raw.deviceType : "desktop",
      points: Number(raw.points) || 0,
      coins: Number(raw.coins) || 0,
      level: Number(raw.level) || 1,
      streak: Number(raw.streak) || 0,
      lessonsCompletedCount: Number(raw.lessonsCompletedCount) || 0,
      testsTakenCount: Number(raw.testsTakenCount) || 0,
      completedNodesCount: Number(raw.completedNodesCount) || 0,
      flashcardsCount: Number(raw.flashcardsCount) || 0,
      studyMinutesToday: Number(raw.studyMinutesToday) || 0,
      weeklyMinutes: Number(raw.weeklyMinutes) || 0,
      sessionsCount: Number(raw.sessionsCount) || 1,
      activeTab: typeof raw.activeTab === "string" ? raw.activeTab : "dashboard",
      tabsVisited: Array.isArray(raw.tabsVisited) ? raw.tabsVisited.filter((x): x is string => typeof x === "string") : [],
      firstSeenAt: typeof raw.firstSeenAt === "string" ? raw.firstSeenAt : "",
      lastActiveAt: typeof raw.lastActiveAt === "string" ? raw.lastActiveAt : "",
      lastActiveDay: typeof raw.lastActiveDay === "string" ? raw.lastActiveDay : "",
      updatedAtMs: Number(raw.updatedAtMs) || 0,
    };
  });

  const legacyUsers = usersSnap
    ? usersSnap.docs.map((d) => ({
        id: d.id,
        data: d.data() as Record<string, unknown>,
      }))
    : [];

  const merged = mergeUsageAndLegacyUserRecords(usageRecords, legacyUsers);

  return {
    records: merged,
    usageStatsCount: usageRecords.length,
    legacyUsersCount: legacyUsers.length,
    fetchedAt: new Date(),
  };
}
