import test from "node:test";
import assert from "node:assert/strict";
import {
  ADMIN_REPORT_EMAIL,
  aggregateUsageReport,
  buildUsageStatPayload,
  extractLocalGuestSnapshot,
  hasExistingLocalGuestData,
  isReportAdminEmail,
  isValidVisitorIdFormat,
  mergeUsageAndLegacyUserRecords,
  readLocalStudyMetrics,
  usageRecordsToCsv,
} from "./usageTelemetry";

function withMockBrowserStorage(
  initialEntries: Record<string, string>,
  fn: (store: Map<string, string>) => void
) {
  const store = new Map<string, string>(Object.entries(initialEntries));
  const sessionStore = new Map<string, string>();
  const mockLocalStorage = {
    get length() {
      return store.size;
    },
    key: (idx: number) => Array.from(store.keys())[idx] ?? null,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  };
  const mockSessionStorage = {
    getItem: (k: string) => sessionStore.get(k) ?? null,
    setItem: (k: string, v: string) => { sessionStore.set(k, v); },
    removeItem: (k: string) => { sessionStore.delete(k); },
  };
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: mockLocalStorage,
    sessionStorage: mockSessionStorage,
    innerWidth: 390,
  };
  try {
    fn(store);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
}

test("hasExistingLocalGuestData distinguishes fresh browsers, Google devices, and returning guest testers", () => {
  // Brand-new browser -> false
  withMockBrowserStorage({}, () => {
    assert.equal(hasExistingLocalGuestData(), false);
  });

  // Device with only uncompleted sample lessons -> false
  withMockBrowserStorage(
    { smart_study_lessons_v2: JSON.stringify([{ id: "sample-1", completed: false }]) },
    () => {
      assert.equal(hasExistingLocalGuestData(), false);
    }
  );

  // Signed-in Google user's browser -> false (handled by Google sync)
  withMockBrowserStorage(
    {
      smart_study_last_uid_v1: "uid12345678",
      smart_study_progress_v2: JSON.stringify({ points: 100 }),
    },
    () => {
      assert.equal(hasExistingLocalGuestData(), false);
    }
  );

  // Returning guest who tested earlier with progress or usage seconds -> true
  withMockBrowserStorage(
    {
      smart_study_progress_v2: JSON.stringify({ points: 85, lessonsCompletedCount: 2 }),
    },
    () => {
      assert.equal(hasExistingLocalGuestData(), true);
    }
  );

  withMockBrowserStorage(
    {
      "smartstudy_app_usage_v1:2026-12-18": JSON.stringify(420),
    },
    () => {
      assert.equal(hasExistingLocalGuestData(), true);
    }
  );
});

test("extractLocalGuestSnapshot harvests all legacy localStorage progress, tabs, quiz history, and usage minutes", () => {
  withMockBrowserStorage(
    {
      smart_study_progress_v2: JSON.stringify({
        displayName: "Học sinh Smile",
        points: 240,
        coins: 55,
        level: 3,
        streak: 2,
        lessonsCompletedCount: 2,
        testsTakenCount: 1,
        completedNodeIds: ["math-1", "math-2"],
        lastActive: "2026-12-16",
      }),
      smart_study_nickname_v2: "Gia Huy",
      smart_study_user_grade: "Lớp 8",
      smart_study_lessons_v2: JSON.stringify([
        { id: "sample-1", completed: true },
        { id: "sample-2", completed: true },
        { id: "custom-3", completed: true },
      ]),
      smart_study_quiz_history_v2: JSON.stringify([{ id: "q1" }, { id: "q2" }, { id: "q3" }]),
      smart_study_flashcards: JSON.stringify([{ id: "f1" }, { id: "f2" }]),
      "smartstudy_app_usage_v1:2026-12-18": JSON.stringify(900), // 15m
      eduquest_active_tab: "quiz",
      eduquest_recent_history_v1: JSON.stringify([{ tabId: "games" }, { tabId: "dictionary" }]),
      smartstudy_ai_threads_v1: JSON.stringify([{ id: "t1", title: "Hỏi toán" }]),
    },
    () => {
      const now = new Date("2026-12-18T10:00:00.000Z");
      const snap = extractLocalGuestSnapshot(now);
      assert.equal(snap.accountType, "guest");
      assert.equal(snap.displayName, "Gia Huy");
      assert.equal(snap.grade, "Lớp 8");
      assert.equal(snap.deviceType, "mobile");
      assert.equal(snap.points, 240);
      assert.equal(snap.coins, 55);
      assert.equal(snap.level, 3);
      assert.equal(snap.streak, 2);
      assert.equal(snap.lessonsCompletedCount, 3);
      assert.equal(snap.testsTakenCount, 3);
      assert.equal(snap.completedNodesCount, 2);
      assert.equal(snap.flashcardsCount, 2);
      assert.equal(snap.studyMinutesToday, 15);
      assert.equal(snap.weeklyMinutes, 15);
      assert.equal(snap.activeTab, "quiz");
      assert.equal(snap.firstSeenAt, "2026-12-16T00:00:00.000Z");
      assert.equal(snap.tabsVisited.includes("games"), true);
      assert.equal(snap.tabsVisited.includes("dictionary"), true);
      assert.equal(snap.tabsVisited.includes("ai-chat"), true);
      assert.equal(snap.tabsVisited.includes("knowledge-map"), true);
      assert.equal(snap.tabsVisited.includes("flashcards"), true);
    }
  );
});

test("readLocalStudyMetrics reads real Smile flashcards, quiz history, weekly minutes, and parentControls daily usage keys", () => {
  withMockBrowserStorage(
    {
      smart_study_flashcards: JSON.stringify([{ id: "1" }, { id: "2" }, { id: "3" }]),
      smart_study_quiz_history_v2: JSON.stringify([{ id: "q1" }, { id: "q2" }]),
      smart_study_weekly_minutes_v1: JSON.stringify({ "2026-12-18": 15, "2026-12-17": 20 }),
      "smartstudy_app_usage_v1:2026-12-18": JSON.stringify(1800), // 30 mins today
      "smartstudy_app_usage_v1:2026-12-16": JSON.stringify(1200), // 20 mins 2 days ago
    },
    () => {
      const now = new Date("2026-12-18T12:00:00");
      const metrics = readLocalStudyMetrics(now);
      assert.equal(metrics.flashcardsCount, 3);
      assert.equal(metrics.quizHistoryCount, 2);
      assert.equal(metrics.studyMinutesToday, 30); // max(15, 30)
      assert.equal(metrics.weeklyMinutes, 50); // max(35, 50)
    }
  );
});

test("isReportAdminEmail matches verified owner email case-insensitively", () => {
  assert.equal(isReportAdminEmail(ADMIN_REPORT_EMAIL), true);
  assert.equal(isReportAdminEmail("  PN9055162@GMAIL.COM "), true);
  assert.equal(isReportAdminEmail("student@gmail.com"), false);
  assert.equal(isReportAdminEmail(null), false);
});

test("buildUsageStatPayload sanitizes guest and google payloads within Firestore schema bounds", () => {
  const now = new Date("2026-12-18T08:30:00.000Z");
  const guestPayload = buildUsageStatPayload({
    visitorId: "guest_abcdef1234567890",
    accountType: "guest",
    uid: "should-be-stripped",
    progress: {
      displayName: "A".repeat(250),
      grade: "Lớp 7",
      points: 999999999,
      coins: -50,
      level: 0,
      streak: 12,
      lessonsCompletedCount: 4,
      testsTakenCount: 3,
      completedNodeIds: ["n1", "n2", "n3"],
    },
    activeTab: "lessons",
    tabsVisited: Array.from({ length: 40 }, (_, i) => `tab_${i}`),
    deviceType: "mobile",
    flashcardsCount: 15,
    studyMinutesToday: 2000,
    weeklyMinutes: 90,
    sessionsCount: 5,
    firstSeenAt: "2026-12-10T01:00:00.000Z",
    now,
  });

  assert.equal(isValidVisitorIdFormat(guestPayload.visitorId), true);
  assert.equal(guestPayload.accountType, "guest");
  assert.equal(guestPayload.uid, "");
  assert.equal(guestPayload.displayName.length, 100);
  assert.equal(guestPayload.points, 10000000);
  assert.equal(guestPayload.coins, 0);
  assert.equal(guestPayload.level, 1);
  assert.equal(guestPayload.studyMinutesToday, 1440);
  assert.equal(guestPayload.completedNodesCount, 3);
  assert.equal(guestPayload.tabsVisited.length, 25);

  const googlePayload = buildUsageStatPayload({
    visitorId: "ignored_id",
    accountType: "google",
    uid: "firebaseUid1234567890",
    progress: { displayName: "Minh Anh", grade: "Lớp 8", points: 120 },
    activeTab: "quiz",
    deviceType: "desktop",
    now,
  });
  assert.equal(googlePayload.visitorId, "google_firebaseUid1234567890");
  assert.equal(googlePayload.uid, "firebaseUid1234567890");
  assert.equal(googlePayload.accountType, "google");
});

test("mergeUsageAndLegacyUserRecords deduplicates Google accounts and retains email + guests", () => {
  const now = new Date("2026-12-18T08:00:00.000Z");
  const guestRec = buildUsageStatPayload({
    visitorId: "guest_1111222233334444",
    accountType: "guest",
    progress: { displayName: "Khách 1", grade: "Lớp 6", points: 45, lessonsCompletedCount: 2 },
    activeTab: "dashboard",
    now,
  });
  const syncedGoogleRec = buildUsageStatPayload({
    visitorId: "google_uidAlpha12345678",
    accountType: "google",
    uid: "uidAlpha12345678",
    progress: { displayName: "An", grade: "Lớp 7", points: 300, lessonsCompletedCount: 5 },
    activeTab: "quiz",
    now,
  });

  const merged = mergeUsageAndLegacyUserRecords(
    [guestRec, syncedGoogleRec],
    [
      {
        id: "uidAlpha12345678",
        data: { uid: "uidAlpha12345678", email: "an@example.com", displayName: "An", progress: { points: 250 } },
      },
      {
        id: "uidBeta999999999",
        data: {
          uid: "uidBeta999999999",
          email: "beta@example.com",
          displayName: "Bình",
          grade: "Lớp 9",
          progress: { points: 500, testsTakenCount: 4, streak: 3 },
          updatedAt: "2026-12-17T06:00:00.000Z",
        },
      },
    ]
  );

  assert.equal(merged.length, 3);
  const alpha = merged.find((r) => r.uid === "uidAlpha12345678");
  assert.equal(alpha?.email, "an@example.com");
  assert.equal(alpha?.points, 300); // prefers newer usageStat points
  const beta = merged.find((r) => r.uid === "uidBeta999999999");
  assert.equal(beta?.accountType, "google");
  assert.equal(beta?.testsTakenCount, 4);

  const summary = aggregateUsageReport(merged, now);
  assert.equal(summary.totalUsers, 3);
  assert.equal(summary.guestUsers, 1);
  assert.equal(summary.googleUsers, 2);
  assert.equal(summary.totalPoints, 845);
  assert.equal(summary.totalLessonsCompleted, 7);
  assert.equal(summary.totalTestsTaken, 4);
  assert.equal(summary.byGrade["Lớp 6"], 1);
  assert.equal(summary.byGrade["Lớp 7"], 1);
  assert.equal(summary.byGrade["Lớp 9"], 1);
});

test("usageRecordsToCsv emits UTF-8 BOM and neutralizes spreadsheet formula injection", () => {
  const rec = buildUsageStatPayload({
    visitorId: "guest_csvtest123456789",
    accountType: "guest",
    progress: { displayName: '=HYPERLINK("http://evil")', grade: "Lớp 6", points: 10 },
    activeTab: "dashboard",
  });
  const csv = usageRecordsToCsv([rec]);
  assert.equal(csv.startsWith("\uFEFF"), true);
  assert.match(csv, /'=HYPERLINK/);
  assert.match(csv, /Tài khoản khách/);
});
