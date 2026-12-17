import React, { useState, useEffect } from "react";
import {
  Sparkles,
  GraduationCap,
  BookOpen,
  Mic,
  Square,
} from "lucide-react";
import { useVoiceToText } from "../hooks/useVoiceToText";
import { SUBJECT_DEFINITIONS } from "./LessonLibraryFilterBar";

interface LessonFormProps {
  onGenerateLesson: (formData: {
    bookName: string;
    subjectId?: string;
    grade: string;
    curriculum: string;
    topicDescription: string;
  }) => Promise<void>;
  onOpenLibraryForSubject?: (subjectId: string, grade: string) => void;
  defaultGrade?: string;
  loading: boolean;
}

const SUPPORTED_SUBJECTS = SUBJECT_DEFINITIONS.filter(
  (s) => s.id !== "all" && s.id !== "other"
);

const PRESET_TOPICS = [
  { subjectId: "math", bookName: "Toán học", grade: "Lớp 6", curriculum: "Kết nối tri thức", topic: "Số nguyên tố và hợp số", emoji: "🔢" },
  { subjectId: "science", bookName: "Khoa học Tự nhiên", grade: "Lớp 7", curriculum: "Cánh diều", topic: "Quang hợp ở thực vật", emoji: "🌱" },
  { subjectId: "social", bookName: "Lịch sử và Địa lý", grade: "Lớp 7", curriculum: "Chân trời sáng tạo", topic: "Vương quốc Phù Nam cổ đại", emoji: "🏰" },
  { subjectId: "english", bookName: "Tiếng Anh", grade: "Lớp 8", curriculum: "Global Success", topic: "Life in the countryside (Cuộc sống làng quê)", emoji: "🌾" },
];

const GRADES = ["Lớp 6", "Lớp 7", "Lớp 8", "Lớp 9"];

const LOADING_MESSAGES = [
  "Đang đối chiếu khung chương trình môn học THCS...",
  "Đang tổng hợp định nghĩa cốt lõi, ví dụ minh họa và công thức trọng tâm...",
  "Đang thiết kế sơ đồ ý chính và các bước giải bài tập mẫu...",
  "Đang biên soạn hệ thống câu hỏi tự kiểm tra bám sát bài học...",
  "Đang kiểm tra độ chính xác của thuật ngữ và ký hiệu toán học...",
  "Bài học đang hoàn tất, sẵn sàng để bạn bắt đầu ôn luyện!",
];

function getSubjectMonogram(bookName: string): string {
  const lower = bookName.toLowerCase();
  if (lower.includes("toán")) return "TOÁN";
  if (lower.includes("khoa học")) return "KHTN";
  if (lower.includes("lịch sử") || lower.includes("địa lý")) return "SỬ-ĐỊA";
  if (lower.includes("tiếng anh") || lower.includes("english")) return "ANH";
  if (lower.includes("tin")) return "TIN";
  if (lower.includes("văn")) return "VĂN";
  if (lower.includes("gdcd") || lower.includes("công dân")) return "GDCD";
  return "MÔN";
}

export default function LessonForm({
  onGenerateLesson,
  onOpenLibraryForSubject,
  defaultGrade = "Lớp 6",
  loading,
}: LessonFormProps) {
  const [subjectId, setSubjectId] = useState("");
  const [grade, setGrade] = useState(
    GRADES.includes(defaultGrade) ? defaultGrade : "Lớp 6"
  );
  const curriculum = "Chương trình GDPT 2018";
  const [topicDescription, setTopicDescription] = useState("");
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);

  const selectedSubject = SUPPORTED_SUBJECTS.find((s) => s.id === subjectId);

  const voice = useVoiceToText({
    lang: subjectId === "english" ? "en-US" : "vi-VN",
    onTranscript: (t) =>
      setTopicDescription((v) => (v.trim() ? `${v.trim()} ${t}` : t)),
  });

  const toggleTopicVoice = () => {
    if (voice.isListening) {
      voice.stopListening();
    } else {
      voice.startListening();
    }
  };

  // Rotate loading text every 3.5 seconds
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (loading) {
      interval = setInterval(() => {
        setLoadingTextIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject) return;

    const trimmedTopic = topicDescription.trim();
    if (!trimmedTopic && onOpenLibraryForSubject) {
      onOpenLibraryForSubject(selectedSubject.id, grade);
      return;
    }

    const gradeNum = /\d/.exec(grade)?.[0] || "";
    const bookName = gradeNum
      ? `${selectedSubject.name} ${gradeNum}`
      : selectedSubject.name;

    onGenerateLesson({
      bookName,
      subjectId: selectedSubject.id,
      grade,
      curriculum,
      topicDescription: trimmedTopic,
    });
  };

  const selectPreset = (preset: (typeof PRESET_TOPICS)[0]) => {
    setSubjectId(preset.subjectId);
    setGrade(preset.grade);
    setTopicDescription(preset.topic);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <header className="ss-page-head">
        <h1 className="ss-page-title">Học bài và ôn tập</h1>
      </header>
      {loading ? (
        /* Loading animation screen */
        <div role="status" className="ss-card p-6 text-center space-y-4">
          <div className="relative w-20 h-20 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-slate-100 border-t-blue-600 animate-spin" />
            <div className="absolute inset-2 bg-blue-600 rounded-full flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-white animate-bounce" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-display font-bold text-slate-900 text-lg">
              Đang tạo bài học…
            </h3>
            <p className="text-blue-700 font-semibold text-sm min-h-[40px] px-4 max-w-md mx-auto">
              "{LOADING_MESSAGES[loadingTextIndex]}"
            </p>
          </div>

          <div className="w-full max-w-xs bg-slate-100 h-2 rounded-full mx-auto overflow-hidden border border-slate-200/80">
            <div
              className="bg-blue-600 h-full animate-pulse"
              style={{ width: "85%" }}
            />
          </div>
        </div>
      ) : (
        /* Input Form */
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Main Form Fields */}
          <form
            onSubmit={handleSubmit}
            className="md:col-span-8 bg-white border border-slate-200/90 p-6 md:p-7 rounded-2xl shadow-2xs space-y-5"
          >
            <div className="space-y-2">
              <label
                htmlFor="lesson-subject"
                className="text-xs font-bold text-slate-800 block"
              >
                Môn học <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <select
                  id="lesson-subject"
                  required
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className={`w-full min-h-[44px] pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 focus:bg-white focus:border-blue-600 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all text-base cursor-pointer ${
                    subjectId ? "text-slate-900" : "text-slate-500"
                  }`}
                >
                  <option value="" className="bg-white text-slate-500">
                    -- Chọn môn học --
                  </option>
                  {SUPPORTED_SUBJECTS.map((sub) => (
                    <option
                      key={sub.id}
                      value={sub.id}
                      className="bg-white text-slate-900"
                    >
                      {sub.name}
                    </option>
                  ))}
                </select>
                <BookOpen
                  className="w-5 h-5 text-blue-600 absolute left-3.5 top-3.5 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="lesson-grade"
                  className="text-xs font-bold text-slate-800 block"
                >
                  Khối lớp
                </label>
                <select
                  id="lesson-grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 border border-slate-300 focus:bg-white focus:border-blue-600 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all text-base cursor-pointer"
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g} className="bg-white text-slate-900">
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="lesson-topic-desc"
                className="text-xs font-bold text-slate-800 block"
              >
                Chủ đề cần ôn{" "}
                <span className="font-normal text-slate-600">
                  (không bắt buộc)
                </span>
              </label>
              <div className="relative">
                <textarea
                  id="lesson-topic-desc"
                  placeholder="Ví dụ: Số nguyên tố và hợp số, Quy tắc dấu ngoặc, hoặc để trống để mở danh sách bài học chuẩn theo môn và lớp đã chọn..."
                  value={topicDescription}
                  onChange={(e) => setTopicDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 pr-12 bg-slate-50 border border-slate-300 focus:bg-white focus:border-blue-600 rounded-xl text-slate-900 text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all resize-none"
                />
                <button
                  type="button"
                  onClick={toggleTopicVoice}
                  aria-pressed={voice.isListening}
                  aria-label={voice.isListening ? "Dừng nói" : "Nói chủ đề bài học"}
                  title={voice.isListening ? "Dừng nói" : "Nói chủ đề bài học"}
                  className={`absolute right-2 top-1.5 flex h-9 w-9 items-center justify-center rounded-full transition ${
                    voice.isListening
                      ? "bg-rose-500 text-white animate-pulse"
                      : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                  }`}
                >
                  {voice.isListening ? (
                    <Square className="h-4 w-4" aria-hidden />
                  ) : (
                    <Mic className="h-5 w-5" aria-hidden />
                  )}
                </button>
              </div>
              {(voice.interimTranscript || voice.error) && (
                <p
                  role="status"
                  className={`text-sm font-medium ${
                    voice.error ? "text-rose-700" : "text-blue-700"
                  }`}
                >
                  {voice.error || `Đang nghe: ${voice.interimTranscript}`}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={!selectedSubject}
              className={`btn-base w-full min-h-[48px] py-3 px-4 sm:px-5 rounded-xl font-bold cursor-pointer ${
                selectedSubject
                  ? "ss-btn-primary text-white"
                  : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
              }`}
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Bắt đầu học ngay</span>
            </button>
          </form>

          {/* Preset Topics Sidebar (4 Cols) */}
          <div className="md:col-span-4 space-y-4">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-3">
              <h3 className="font-display font-bold text-slate-900 text-sm flex items-center gap-2">
                <GraduationCap className="text-blue-600 w-4 h-4 shrink-0" />
                <span>Chuyên đề gợi ý ôn tập</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Chọn nhanh một chuyên đề mẫu bên dưới để tự động điền thông tin:
              </p>

              <div className="space-y-2 pt-1">
                {PRESET_TOPICS.map((preset, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => selectPreset(preset)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200/90 bg-slate-50/70 hover:border-blue-300 hover:bg-blue-50/50 transition-all flex items-start gap-3 group cursor-pointer"
                  >
                    <span className="px-2 py-1 rounded-lg bg-white border border-slate-200 font-mono text-[10px] font-bold text-blue-700 shrink-0 mt-0.5">
                      {getSubjectMonogram(preset.bookName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-xs text-slate-900 block group-hover:text-blue-700 transition-colors line-clamp-2">
                        {preset.topic}
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                        {preset.bookName} • {preset.grade}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Chọn môn học và khối lớp rồi để trống chủ đề để mở nhanh danh sách bài học chuẩn theo chương trình, hoặc nhập chủ đề cụ thể để tạo bài ôn tập riêng.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
