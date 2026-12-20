import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "firebase/auth";
import {
  BarChart3,
  CheckCircle2,
  CloudUpload,
  Download,
  FileSpreadsheet,
  Laptop,
  LogIn,
  Printer,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
  Users,
} from "lucide-react";
import type { Lesson, UserProgress } from "../types";
import {
  ADMIN_REPORT_EMAIL,
  aggregateUsageReport,
  buildUsageStatPayload,
  detectDeviceType,
  getOrCreateFirstSeenIso,
  getOrCreateUsageVisitorId,
  isReportAdminEmail,
  readLocalStudyMetrics,
  readSessionsCount,
  readVisitedTabs,
  usageRecordsToCsv,
  type UsageStatRecord,
} from "../lib/usageTelemetry";
import { fetchAdminUsageReport, syncUsageTelemetryToCloud } from "../lib/usageTelemetryCloud";

export interface UserReportPanelProps {
  user: User | null;
  progress: UserProgress;
  lessons: Lesson[];
  activeTab: string;
  onRequestSignIn?: () => void;
}

const TAB_LABELS: Record<string, string> = {
  dashboard: "Trang chủ",
  lessons: "Học bài",
  "knowledge-map": "Bản đồ tri thức",
  podcast: "Podcast",
  quiz: "Trắc nghiệm",
  flashcards: "Flashcards",
  games: "Trò chơi",
  "study-tools": "Công cụ học tập",
  dictionary: "Từ điển",
  "parent-teacher": "Phụ huynh",
  "ai-chat": "Trợ lý AI",
  profile: "Hồ sơ",
  shop: "Cửa hàng",
  leaderboard: "Bảng vàng",
};

function formatShortTime(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function downloadBlob(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function UserReportPanel({
  user,
  progress,
  lessons,
  activeTab,
  onRequestSignIn,
}: UserReportPanelProps) {
  const isAdmin = isReportAdminEmail(user?.email);

  const localRecord = useMemo<UsageStatRecord>(() => {
    const metrics = readLocalStudyMetrics();
    return buildUsageStatPayload({
      visitorId: getOrCreateUsageVisitorId(user?.uid),
      accountType: user ? "google" : "guest",
      uid: user?.uid || "",
      progress: {
        ...progress,
        testsTakenCount: Math.max(progress.testsTakenCount || 0, metrics.quizHistoryCount),
      },
      lessons,
      activeTab,
      tabsVisited: readVisitedTabs(activeTab),
      deviceType: detectDeviceType(),
      flashcardsCount: metrics.flashcardsCount,
      studyMinutesToday: metrics.studyMinutesToday,
      weeklyMinutes: metrics.weeklyMinutes,
      sessionsCount: readSessionsCount(),
      firstSeenAt: getOrCreateFirstSeenIso(),
    });
  }, [user, progress, lessons, activeTab]);

  const [cloudRecords, setCloudRecords] = useState<UsageStatRecord[]>([]);
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [lastFetchedAt, setLastFetchedAt] = useState<Date | null>(null);
  const [syncingNow, setSyncingNow] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [accountFilter, setAccountFilter] = useState<"all" | "guest" | "google">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const loadCloudReport = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingCloud(true);
    setCloudError(null);
    try {
      const res = await fetchAdminUsageReport(500);
      setCloudRecords(res.records);
      setLastFetchedAt(res.fetchedAt);
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes("hạn mức")
          ? err.message
          : "Không thể tải danh sách người dùng từ Firestore lúc này. Vui lòng kiểm tra kết nối mạng hoặc tải lại.";
      setCloudError(msg);
    } finally {
      setLoadingCloud(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadCloudReport();
    }
  }, [isAdmin, loadCloudReport]);

  const handleSyncCurrentNow = async () => {
    setSyncingNow(true);
    setSyncNotice(null);
    try {
      const ok = await syncUsageTelemetryToCloud(localRecord, { force: true });
      if (ok) {
        setSyncNotice("Đã lưu dữ liệu phiên hiện tại lên cơ sở dữ liệu Firestore.");
        if (isAdmin) {
          await loadCloudReport();
        }
      } else {
        setSyncNotice("Chưa thể gửi lên đám mây (đang ngoại tuyến hoặc đạt hạn mức). Dữ liệu vẫn an toàn trên máy.");
      }
    } finally {
      setSyncingNow(false);
    }
  };

  const activeRecords = useMemo<UsageStatRecord[]>(() => {
    if (!isAdmin) return [localRecord];
    if (cloudRecords.length === 0) return [localRecord];
    // Ensure current device appears immediately even before Firestore snapshot catches up
    const hasCurrent = cloudRecords.some((r) => r.visitorId === localRecord.visitorId);
    return hasCurrent ? cloudRecords : [localRecord, ...cloudRecords];
  }, [isAdmin, cloudRecords, localRecord]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeRecords.filter((r) => {
      if (accountFilter !== "all" && r.accountType !== accountFilter) return false;
      if (!q) return true;
      return (
        r.displayName.toLowerCase().includes(q) ||
        r.visitorId.toLowerCase().includes(q) ||
        (r.email || "").toLowerCase().includes(q) ||
        r.grade.toLowerCase().includes(q)
      );
    });
  }, [activeRecords, accountFilter, searchQuery]);

  const summary = useMemo(() => aggregateUsageReport(activeRecords), [activeRecords]);

  const handleExportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const csv = usageRecordsToCsv(filteredRecords);
    downloadBlob(csv, `smile-bao-cao-nguoi-dung-${stamp}.csv`, "text/csv;charset=utf-8;");
  };

  const handleExportJson = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const payload = {
      generatedAt: new Date().toISOString(),
      scope: isAdmin ? "all-firestore-users-and-guests" : "current-device-local",
      summary,
      records: filteredRecords,
    };
    downloadBlob(JSON.stringify(payload, null, 2), `smile-bao-cao-nguoi-dung-${stamp}.json`, "application/json;charset=utf-8;");
  };

  const handlePrint = () => {
    window.print();
  };

  const gradeEntries = Object.entries(summary.byGrade).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-4">
      {/* Status & Cloud Sync banner */}
      <section className="rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[var(--ss-accent,#0f766e)]" aria-hidden />
              <h4 className="text-base font-extrabold text-[var(--ss-deep,#134e4a)]">
                {isAdmin
                  ? "Tổng hợp toàn bộ người dùng (Khách & Google)"
                  : "Thống kê thiết bị hiện tại & Đồng bộ khách"}
              </h4>
            </div>
            <p className="text-xs font-medium text-slate-600 leading-relaxed">
              {isAdmin
                ? `Đang xem dữ liệu trực tiếp từ Firestore (cả người dùng chế độ Khách lẫn tài khoản Google).${
                    lastFetchedAt ? ` Cập nhật lúc ${lastFetchedAt.toLocaleTimeString("vi-VN")}.` : ""
                  }`
                : "Mỗi người dùng chế độ Khách đều tự động lưu tóm tắt tiến độ học (ẩn danh) lên Firestore để tổng hợp báo cáo."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSyncCurrentNow}
              disabled={syncingNow}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-soft,#f0fdfa)] px-3 py-1.5 text-xs font-extrabold text-[var(--ss-accent,#0f766e)] hover:bg-[var(--ss-pill,#ccfbf1)] disabled:opacity-50 cursor-pointer"
            >
              <CloudUpload className="h-3.5 w-3.5" aria-hidden />
              {syncingNow ? "Đang lưu..." : "Lưu phiên này ngay"}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => void loadCloudReport()}
                disabled={loadingCloud}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--ss-accent,#0f766e)] px-3 py-1.5 text-xs font-extrabold text-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingCloud ? "animate-spin" : ""}`} aria-hidden />
                {loadingCloud ? "Đang tải..." : "Làm mới dữ liệu"}
              </button>
            )}
          </div>
        </div>

        {syncNotice && (
          <p className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
            <span>{syncNotice}</span>
          </p>
        )}

        {cloudError && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700" role="alert">
            {cloudError}
          </p>
        )}

        {!isAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5">
            <p className="text-xs font-semibold text-amber-900 leading-relaxed">
              Để xem và xuất báo cáo <strong>toàn bộ người dùng từ các máy khác</strong> trên Firestore, hãy đăng nhập Google bằng tài khoản quản trị (<strong>{ADMIN_REPORT_EMAIL}</strong>).
            </p>
            {onRequestSignIn && (
              <button
                type="button"
                onClick={onRequestSignIn}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-amber-700 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-amber-800 cursor-pointer shrink-0"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden />
                Đăng nhập quản trị
              </button>
            )}
          </div>
        )}
      </section>

      {/* KPI Cards */}
      <section aria-label="Chỉ số tổng quan" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          {
            label: "Tổng người dùng",
            value: summary.totalUsers.toLocaleString("vi-VN"),
            sub: `${summary.guestUsers} Khách · ${summary.googleUsers} Google`,
          },
          {
            label: "Hoạt động hôm nay",
            value: summary.activeToday.toLocaleString("vi-VN"),
            sub: `${summary.activeLast7Days} người trong 7 ngày`,
          },
          {
            label: "Bài đã hoàn thành",
            value: summary.totalLessonsCompleted.toLocaleString("vi-VN"),
            sub: `${summary.totalTestsTaken} bài trắc nghiệm`,
          },
          {
            label: "Tổng điểm XP",
            value: summary.totalPoints.toLocaleString("vi-VN"),
            sub: `${summary.totalStudyMinutesWeek} phút học · TB ${summary.avgStreak} ngày`,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] p-3.5"
          >
            <p className="text-xs font-bold text-slate-500">{kpi.label}</p>
            <p className="mt-1 font-display text-2xl font-black text-[var(--ss-deep,#134e4a)]">
              {kpi.value}
            </p>
            <p className="mt-0.5 text-[11px] font-semibold text-slate-600">{kpi.sub}</p>
          </div>
        ))}
      </section>

      {/* Grade & Device Breakdown */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] p-4 space-y-2.5">
          <h5 className="text-sm font-extrabold text-[var(--ss-deep,#134e4a)]">Phân bố theo Khối lớp</h5>
          <div className="space-y-2">
            {gradeEntries.map(([grade, count]) => {
              const pct = summary.totalUsers > 0 ? Math.round((count / summary.totalUsers) * 100) : 0;
              return (
                <div key={grade} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>{grade}</span>
                    <span>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[var(--ss-accent,#0f766e)]"
                      style={{ width: `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] p-4 space-y-2.5">
          <h5 className="text-sm font-extrabold text-[var(--ss-deep,#134e4a)]">Thiết bị & Mục dùng nhiều</h5>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Điện thoại", count: summary.byDevice.mobile, icon: Smartphone },
              { label: "Máy bảng", count: summary.byDevice.tablet, icon: Tablet },
              { label: "Máy tính", count: summary.byDevice.desktop, icon: Laptop },
            ].map(({ label, count, icon: DevIcon }) => (
              <div
                key={label}
                className="flex flex-col items-center rounded-xl border border-[var(--ss-line,#ccfbf1)] bg-[var(--ss-soft,#f0fdfa)] p-2.5 text-center"
              >
                <DevIcon className="h-4 w-4 text-[var(--ss-accent,#0f766e)]" aria-hidden />
                <span className="mt-1 text-base font-black text-[var(--ss-deep,#134e4a)]">{count}</span>
                <span className="text-[11px] font-semibold text-slate-600">{label}</span>
              </div>
            ))}
          </div>
          {summary.topTabs.length > 0 && (
            <div className="pt-1 flex flex-wrap gap-1.5">
              {summary.topTabs.slice(0, 6).map((t) => (
                <span
                  key={t.tab}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700"
                >
                  {TAB_LABELS[t.tab] || t.tab}: {t.users}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Export toolbar & User detail table */}
      <section className="rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--ss-accent,#0f766e)]" aria-hidden />
            <h5 className="text-sm font-extrabold text-[var(--ss-deep,#134e4a)]">
              Danh sách chi tiết ({filteredRecords.length})
            </h5>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[var(--ss-accent,#0f766e)] px-3 py-1.5 text-xs font-extrabold text-white hover:opacity-95 cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden />
              Xuất CSV (Excel)
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] px-3 py-1.5 text-xs font-extrabold text-[var(--ss-accent,#0f766e)] hover:bg-[var(--ss-soft,#f0fdfa)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden />
              Xuất JSON
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] px-3 py-1.5 text-xs font-extrabold text-[var(--ss-accent,#0f766e)] hover:bg-[var(--ss-soft,#f0fdfa)] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden />
              In / PDF
            </button>
          </div>
        </div>

        {/* Filter & search controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[var(--ss-border,#b2ebe2)] p-0.5 bg-[var(--ss-soft,#f0fdfa)]">
            {(
              [
                { id: "all", label: `Tất cả (${activeRecords.length})` },
                { id: "guest", label: `Khách (${summary.guestUsers})` },
                { id: "google", label: `Google (${summary.googleUsers})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAccountFilter(f.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer transition ${
                  accountFilter === f.id
                    ? "bg-[var(--ss-accent,#0f766e)] text-white"
                    : "text-[var(--ss-deep,#134e4a)] hover:bg-white/70"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <label className="relative flex-1 min-w-[180px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" aria-hidden />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên, mã khách, email, lớp..."
              className="w-full rounded-xl border border-[var(--ss-border,#b2ebe2)] bg-white py-1.5 pl-8 pr-3 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:border-[var(--ss-accent,#0f766e)] focus:outline-none"
            />
          </label>
        </div>

        {/* Responsive table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-[var(--ss-soft,#f0fdfa)] text-[11px] font-extrabold text-[var(--ss-deep,#134e4a)]">
              <tr>
                <th className="px-3 py-2">Người dùng</th>
                <th className="px-3 py-2">Loại</th>
                <th className="px-3 py-2">Lớp</th>
                <th className="px-3 py-2 text-right">XP</th>
                <th className="px-3 py-2 text-right">Bài học</th>
                <th className="px-3 py-2 text-right">Đề</th>
                <th className="px-3 py-2 text-right">Phút/tuần</th>
                <th className="px-3 py-2">Gần nhất</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-3 py-6 text-center text-xs font-semibold text-slate-500">
                    Chưa có bản ghi nào phù hợp bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => (
                  <tr key={r.visitorId} className="hover:bg-slate-50/80">
                    <td className="px-3 py-2">
                      <p className="font-bold text-slate-900">{r.displayName}</p>
                      <p className="font-mono text-[10px] text-slate-500">
                        {r.email || r.visitorId.slice(0, 18)}
                      </p>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                          r.accountType === "google"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {r.accountType === "google" ? "Google" : "Khách"}
                      </span>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap font-semibold text-slate-700">{r.grade}</td>
                    <td className="px-3 py-2 text-right font-mono font-bold text-slate-900">
                      {r.points.toLocaleString("vi-VN")}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-700">{r.lessonsCompletedCount}</td>
                    <td className="px-3 py-2 text-right font-mono text-slate-700">{r.testsTakenCount}</td>
                    <td className="px-3 py-2 text-right font-mono text-slate-700">{r.weeklyMinutes}</td>
                    <td className="px-3 py-2 whitespace-nowrap text-[11px] text-slate-600">
                      {formatShortTime(r.lastActiveAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
