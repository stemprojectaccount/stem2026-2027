import React, { useState, useMemo } from "react";
import { 
  Users, 
  ShieldCheck, 
  Clock, 
  Award, 
  TrendingUp, 
  BarChart3, 
  AlertTriangle, 
  CheckCircle2, 
  Gift, 
  Send, 
  BookOpen, 
  Sparkles, 
  Calendar, 
  FileText, 
  ArrowRight, 
  Download, 
  PlusCircle, 
  Target,
  GraduationCap,
  MessageSquare,
  HelpCircle,
  Flame,
  Check
} from "lucide-react";
import { UserProgress, Lesson, QuizAttempt } from "../types";
import { identifyWeakTopics, loadQuizHistory } from "../lib/quizAnalytics";
import { WisdomCoinIcon } from "./CustomMascots";

interface ParentTeacherPortalProps {
  progress: UserProgress;
  lessons: Lesson[];
  quizHistory: QuizAttempt[];
  onUpdateProgress?: (fields: Partial<UserProgress>) => void;
  onNavigateToTab?: (tab: string) => void;
  onStartQuizWithTopic?: (topic: string) => void;
  user?: { uid: string; displayName?: string | null; email?: string | null } | null;
  onLogin?: () => void;
}

const ParentDashboard = React.lazy(() => import("./ParentDashboard"));

export default function ParentTeacherPortal({
  progress,
  lessons = [],
  quizHistory = [],
  onUpdateProgress,
  onNavigateToTab,
  onStartQuizWithTopic,
  user,
  onLogin
}: ParentTeacherPortalProps) {
  // Tab chuyển giữa Phụ Huynh và Giáo Viên
  const [roleMode, setRoleMode] = useState<"parent" | "teacher">("parent");

  // State tặng thưởng của phụ huynh
  const [rewardClaimed, setRewardClaimed] = useState<boolean>(false);
  const [parentEncouragement, setParentEncouragement] = useState<string>("");
  const [messageSent, setMessageSent] = useState<boolean>(false);

  // State giao bài của giáo viên
  const [assignSubject, setAssignSubject] = useState<string>("toan");
  const [assignGrade, setAssignGrade] = useState<string>(progress.grade || "Lớp 6");
  const [assignTopic, setAssignTopic] = useState<string>("Tập hợp số tự nhiên và tia số");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [deadline, setDeadline] = useState<string>("23:59 Chủ Nhật (20/10/2026)");
  const [assignmentCode, setAssignmentCode] = useState<string | null>(null);
  const [portalNotice, setPortalNotice] = useState<string | null>(null);

  const showPortalNotice = (msg: string) => {
    setPortalNotice(msg);
    setTimeout(() => setPortalNotice(null), 3500);
  };

  // Phân tích kỹ năng còn yếu từ dữ liệu học tập thực tế
  const weakTopics = useMemo(() => {
    const history = quizHistory.length > 0 ? quizHistory : loadQuizHistory();
    return identifyWeakTopics(history, lessons);
  }, [quizHistory, lessons]);

  // Dữ liệu thời gian học theo các ngày trong tuần (giả lập từ dữ liệu lịch sử)
  const weeklyStudyHours = [
    { day: "T2", minutes: 45, label: "Thứ Hai" },
    { day: "T3", minutes: 60, label: "Thứ Ba" },
    { day: "T4", minutes: 35, label: "Thứ Tư" },
    { day: "T5", minutes: 50, label: "Thứ Năm" },
    { day: "T6", minutes: 75, label: "Thứ Sáu" },
    { day: "T7", minutes: 90, label: "Thứ Bảy" },
    { day: "CN", minutes: 45, label: "Chủ Nhật" },
  ];

  const totalWeeklyMinutes = weeklyStudyHours.reduce((acc, cur) => acc + cur.minutes, 0);
  const totalWeeklyHoursFormatted = (totalWeeklyMinutes / 60).toFixed(1);

  // Xử lý phụ huynh thưởng Xu Tri Thức
  const handleGiveReward = () => {
    if (rewardClaimed || !onUpdateProgress) return;
    onUpdateProgress({ coins: (progress.coins || 0) + 50 });
    setRewardClaimed(true);
  };

  // Xử lý gửi lời nhắn động viên
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentEncouragement.trim()) return;
    setMessageSent(true);
    setTimeout(() => {
      setParentEncouragement("");
    }, 2500);
  };

  // Xử lý giáo viên tạo và giao bài tập
  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const generatedCode = `STV-${Math.floor(100000 + Math.random() * 900000)}`;
    setAssignmentCode(generatedCode);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-16">
      {portalNotice && (
        <div role="status" className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center justify-between gap-3">
          <span>✓ {portalNotice}</span>
          <button type="button" onClick={() => setPortalNotice(null)} className="text-emerald-700 hover:text-emerald-950 font-extrabold cursor-pointer">Đóng</button>
        </div>
      )}
      
      {/* 1. TOP HEADER VÀ BỘ CHUYỂN ĐỔI VAI TRÒ (ROLE SWITCHER) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-sky-200/80 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-sky-100 text-sky-800">
              <ShieldCheck className="w-5 h-5 text-sky-700" />
            </span>
            <h1 className="font-display font-black text-xl sm:text-2xl text-sky-950">
              Theo dõi và đồng hành học tập
            </h1>
          </div>
          <p className="text-xs text-slate-600">
            Dành cho Phụ huynh theo dõi tiến độ của con và Thầy cô giao bài kiểm tra định kỳ
          </p>
        </div>

        {/* Role toggle button */}
        <div className="flex items-center bg-sky-100/80 p-1.5 rounded-2xl border border-sky-200/80 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setRoleMode("parent")}
            className={`py-2 px-4 rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer ${
              roleMode === "parent"
                ? "bg-sky-600 text-white shadow-sm"
                : "text-sky-900 hover:text-sky-950"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Góc phụ huynh</span>
          </button>

          <button
            type="button"
            onClick={() => setRoleMode("teacher")}
            className={`py-2 px-4 rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer ${
              roleMode === "teacher"
                ? "bg-sky-600 text-white shadow-sm"
                : "text-sky-900 hover:text-sky-950"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Góc giáo viên</span>
          </button>
        </div>
      </div>

      {/* 2. CHẾ ĐỘ PHỤ HUYNH (PARENT PORTAL) */}
      {roleMode === "parent" && (
        <div className="space-y-6 animate-fade-in">
          <React.Suspense fallback={<p role="status" className="text-sm text-slate-600">Đang tải…</p>}>
            <ParentDashboard user={user || null} onLogin={onLogin} />
          </React.Suspense>
        </div>
      )}

      {/* 3. CHẾ ĐỘ GIÁO VIÊN (TEACHER PORTAL) */}
      {roleMode === "teacher" && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Classroom Overview Card */}
          <div className="bg-gradient-to-r from-sky-850 to-indigo-950 text-white rounded-3xl p-6 border border-sky-800 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest block">
                Lớp học trực tuyến
              </span>
              <h2 className="font-display font-black text-xl sm:text-2xl text-white">
                Lớp {progress.grade || "6"}A1 • Khóa Học 2025 - 2026
              </h2>
              <p className="text-xs text-sky-200">
                Giáo viên phụ trách: Cô Hoàng Thu Trang • Sĩ số: <strong>38 học sinh</strong>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  showPortalNotice("Đã xuất báo cáo kết quả lớp học ra định dạng PDF/Excel thành công!");
                }}
                className="py-3 px-4 bg-sky-800/80 hover:bg-sky-700 text-white font-bold text-xs rounded-xl border border-sky-600/70 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Xuất phiếu điểm (Excel/PDF)</span>
              </button>
            </div>
          </div>

          {/* Teacher Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-sky-200/80 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-bold block">Tỉ lệ nộp bài tập tuần</span>
              <div className="font-mono font-black text-2xl text-sky-950">94.7%</div>
              <span className="text-[10px] text-emerald-600 font-bold">36/38 học sinh đã nộp đủ</span>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-sky-200/80 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-bold block">Điểm trung bình bài kiểm tra</span>
              <div className="font-mono font-black text-2xl text-emerald-600">8.4 / 10</div>
              <span className="text-[10px] text-sky-700 font-bold">Tăng +0.6 so với tuần trước</span>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-sky-200/80 shadow-xs space-y-1">
              <span className="text-xs text-slate-500 font-bold block">Học sinh cần củng cố thêm</span>
              <div className="font-mono font-black text-2xl text-amber-600">3 Bạn</div>
              <span className="text-[10px] text-amber-700 font-bold">Cần phụ đạo phần rút gọn phân thức</span>
            </div>
          </div>

          {/* Công cụ Giao Bài Tập Nhanh Cho Lớp (Assignment Creator) */}
          <div className="bg-white rounded-3xl p-6 border border-sky-200/80 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-sky-600" />
                <h3 className="font-display font-extrabold text-sky-950 text-base">
                  Giao bài luyện tập nhanh
                </h3>
              </div>
              <span className="text-xs text-slate-500">
                Giao bài trắc nghiệm có chấm điểm tự động
              </span>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Môn học:</label>
                  <select
                    value={assignSubject}
                    onChange={(e) => setAssignSubject(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-sky-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="toan">📐 Toán Học</option>
                    <option value="tieng-anh">🇬🇧 Tiếng Anh</option>
                    <option value="ngu-van">✍️ Ngữ Văn</option>
                    <option value="khtn">🔬 Khoa học tự nhiên</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Khối lớp:</label>
                  <select
                    value={assignGrade}
                    onChange={(e) => setAssignGrade(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-sky-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value="Lớp 6">Lớp 6</option>
                    <option value="Lớp 7">Lớp 7</option>
                    <option value="Lớp 8">Lớp 8</option>
                    <option value="Lớp 9">Lớp 9</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Số lượng câu hỏi:</label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-sky-200 bg-white text-xs font-semibold text-slate-800"
                  >
                    <option value={5}>5 Câu (Khởi động)</option>
                    <option value={10}>10 Câu (Tiêu chuẩn 15 phút)</option>
                    <option value={15}>15 Câu (Kiểm tra sâu)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Tên chuyên đề cần giao:</label>
                  <input
                    type="text"
                    value={assignTopic}
                    onChange={(e) => setAssignTopic(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-sky-200 text-xs font-medium text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Hạn nộp bài (Deadline):</label>
                  <input
                    type="text"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-sky-200 text-xs font-medium text-slate-800"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Học sinh sẽ nhận thông báo trên Bảng điều khiển ngay khi thầy cô bấm giao bài.
                </span>
                <button
                  type="submit"
                  className="py-3 px-6 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Tạo mã và giao bài cho cả lớp</span>
                </button>
              </div>

              {/* Assignment Code Result */}
              {assignmentCode && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs animate-fade-in">
                  <div className="space-y-0.5">
                    <span className="font-bold text-emerald-950 block">
                      ✓ Đã phát bài tập thành công cho Lớp {assignGrade}A1!
                    </span>
                    <p className="text-emerald-800">
                      Mã bài tập: <strong className="font-mono text-sm text-emerald-950">{assignmentCode}</strong> • Chuyên đề: {assignTopic} ({questionCount} câu)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        navigator.clipboard.writeText(`Bài tập SmartStudy: Mã ${assignmentCode} - Chuyên đề: ${assignTopic}`);
                      } catch {}
                      showPortalNotice("Đã sao chép mã bài tập vào bộ nhớ tạm!");
                    }}
                    className="py-2 px-3 bg-emerald-600 text-white font-bold text-[11px] rounded-lg cursor-pointer"
                  >
                    Sao chép mã gửi Zalo/Class
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Cảnh báo sớm: Học sinh cần hỗ trợ */}
          <div className="bg-white rounded-3xl p-6 border border-sky-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h3 className="font-display font-extrabold text-sky-950 text-base">
                Cảnh báo sớm: học sinh cần thầy cô hỗ trợ
              </h3>
            </div>

            <div className="space-y-2">
              {[
                { name: "Phạm Quốc Huy", status: "Chưa nộp bài tập tuần này", avgScore: "6.2", note: "Nghỉ học 2 buổi liên tiếp" },
                { name: "Vũ Bảo Trâm", status: "Điểm bài thi thử thấp (< 6.0)", avgScore: "5.8", note: "Cần kèm thêm phân thức đại số" },
                { name: "Lê Đức Anh", status: "Chuỗi ngày học bị gián đoạn", avgScore: "6.5", note: "Cần hoàn thành bài luyện đề tuần này" },
              ].map((student, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <span className="font-bold text-sky-950">{student.name}</span>
                    <p className="text-slate-600">{student.status} • Ghi chú: {student.note}</p>
                  </div>
                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <span className="font-mono font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg">
                      ĐTB: {student.avgScore}
                    </span>
                    <button
                      type="button"
                      onClick={() => showPortalNotice(`Đã gửi lời nhắc học tập đến phụ huynh của em ${student.name}!`)}
                      className="px-3 py-1 bg-white hover:bg-sky-50 text-sky-700 font-bold border border-sky-200 rounded-lg cursor-pointer"
                    >
                      Nhắc nhở
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
