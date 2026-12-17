import { Lesson } from "../types";

export interface SubjectItem {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  accentColor: string;
  borderActive: string;
  bgActive: string;
  bgLight: string;
  textLight: string;
}

export type LessonDifficultyLevel = "Dễ" | "Trung bình" | "Khó";
export type LessonContentType = "Lý thuyết" | "Bài tập" | "Tóm tắt";

export interface DifficultyOptionItem {
  id: "all" | LessonDifficultyLevel;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  activeClass: string;
  dotColor: string;
}

export interface ContentTypeOptionItem {
  id: "all" | LessonContentType;
  label: string;
  shortLabel: string;
  description: string;
  icon: string;
  badgeClass: string;
  activeClass: string;
}

export const DIFFICULTY_OPTIONS: DifficultyOptionItem[] = [
  {
    id: "all",
    label: "Tất cả mức độ",
    shortLabel: "Tất cả",
    description: "Hiển thị mọi mức độ bài học",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    activeClass: "bg-[#0f766e] text-white border-[#0f766e] shadow-2xs",
    dotColor: "bg-slate-400"
  },
  {
    id: "Dễ",
    label: "Cơ bản (Dễ)",
    shortLabel: "Cơ bản",
    description: "Kiến thức nền tảng, dễ hiểu, nắm bắt nhanh",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    activeClass: "bg-emerald-600 text-white border-emerald-600 shadow-2xs",
    dotColor: "bg-emerald-500"
  },
  {
    id: "Trung bình",
    label: "Trung bình (Vận dụng)",
    shortLabel: "Trung bình",
    description: "Kết hợp lý thuyết và phân tích tình huống",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    activeClass: "bg-amber-600 text-white border-amber-600 shadow-2xs",
    dotColor: "bg-amber-500"
  },
  {
    id: "Khó",
    label: "Nâng cao (Khó)",
    shortLabel: "Nâng cao",
    description: "Chuyên đề sâu, biến đổi công thức và vận dụng cao",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    activeClass: "bg-rose-600 text-white border-rose-600 shadow-2xs",
    dotColor: "bg-rose-500"
  }
];

export const CONTENT_TYPE_OPTIONS: ContentTypeOptionItem[] = [
  {
    id: "all",
    label: "Tất cả loại",
    shortLabel: "Tất cả",
    description: "Toàn bộ tài liệu học tập",
    icon: "📚",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    activeClass: "bg-[#0f766e] text-white border-[#0f766e] shadow-2xs"
  },
  {
    id: "Lý thuyết",
    label: "Lý thuyết",
    shortLabel: "Lý thuyết",
    description: "Khái niệm cốt lõi, giải thích bản chất và định nghĩa",
    icon: "📖",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    activeClass: "bg-sky-600 text-white border-sky-600 shadow-2xs"
  },
  {
    id: "Bài tập",
    label: "Bài tập",
    shortLabel: "Bài tập",
    description: "Bài tập tự luyện, ví dụ giải chi tiết và câu hỏi củng cố",
    icon: "✍️",
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
    activeClass: "bg-indigo-600 text-white border-indigo-600 shadow-2xs"
  },
  {
    id: "Tóm tắt",
    label: "Tóm tắt",
    shortLabel: "Tóm tắt",
    description: "Bảng công thức, sơ đồ so sánh và ghi nhớ trọng tâm",
    icon: "⚡",
    badgeClass: "bg-purple-50 text-purple-800 border-purple-200",
    activeClass: "bg-purple-600 text-white border-purple-600 shadow-2xs"
  }
];

export const SUBJECT_DEFINITIONS: SubjectItem[] = [
  {
    id: "all",
    name: "Tất cả môn",
    shortName: "Tất cả",
    icon: "📚",
    accentColor: "sky",
    borderActive: "border-sky-500",
    bgActive: "bg-sky-600 text-white shadow-sm",
    bgLight: "bg-sky-100 text-sky-800",
    textLight: "text-sky-700"
  },
  {
    id: "math",
    name: "Toán học",
    shortName: "Toán",
    icon: "📐",
    accentColor: "indigo",
    borderActive: "border-indigo-500",
    bgActive: "bg-indigo-600 text-white shadow-sm",
    bgLight: "bg-indigo-50 text-indigo-700 border-indigo-200",
    textLight: "text-indigo-700"
  },
  {
    id: "english",
    name: "Tiếng Anh",
    shortName: "Tiếng Anh",
    icon: "🔤",
    accentColor: "emerald",
    borderActive: "border-emerald-500",
    bgActive: "bg-emerald-600 text-white shadow-sm",
    bgLight: "bg-emerald-50 text-emerald-700 border-emerald-200",
    textLight: "text-emerald-700"
  },
  {
    id: "literature",
    name: "Ngữ văn",
    shortName: "Văn",
    icon: "✍️",
    accentColor: "rose",
    borderActive: "border-rose-500",
    bgActive: "bg-rose-600 text-white shadow-sm",
    bgLight: "bg-rose-50 text-rose-700 border-rose-200",
    textLight: "text-rose-700"
  },
  {
    id: "science",
    name: "Khoa học Tự nhiên",
    shortName: "KHTN",
    icon: "🔬",
    accentColor: "teal",
    borderActive: "border-teal-500",
    bgActive: "bg-teal-600 text-white shadow-sm",
    bgLight: "bg-teal-50 text-teal-700 border-teal-200",
    textLight: "text-teal-700"
  },
  {
    id: "social",
    name: "Lịch sử và Địa lý",
    shortName: "Sử - Địa",
    icon: "🌍",
    accentColor: "amber",
    borderActive: "border-amber-500",
    bgActive: "bg-amber-600 text-white shadow-sm",
    bgLight: "bg-amber-50 text-amber-700 border-amber-200",
    textLight: "text-amber-700"
  },
  {
    id: "informatics",
    name: "Tin học",
    shortName: "Tin học",
    icon: "💻",
    accentColor: "cyan",
    borderActive: "border-cyan-500",
    bgActive: "bg-cyan-600 text-white shadow-sm",
    bgLight: "bg-cyan-50 text-cyan-700 border-cyan-200",
    textLight: "text-cyan-700"
  },
  {
    id: "civic",
    name: "GDCD / Đạo đức",
    shortName: "GDCD",
    icon: "⚖️",
    accentColor: "purple",
    borderActive: "border-purple-500",
    bgActive: "bg-purple-600 text-white shadow-sm",
    bgLight: "bg-purple-50 text-purple-700 border-purple-200",
    textLight: "text-purple-700"
  },
  {
    id: "other",
    name: "Môn khác",
    shortName: "Khác",
    icon: "🎨",
    accentColor: "slate",
    borderActive: "border-slate-500",
    bgActive: "bg-slate-700 text-white shadow-sm",
    bgLight: "bg-slate-100 text-slate-700 border-slate-200",
    textLight: "text-slate-700"
  }
];

export const GRADE_OPTIONS = [
  { id: "all", label: "Tất cả khối lớp" },
  { id: "Lớp 6", label: "Khối Lớp 6" },
  { id: "Lớp 7", label: "Khối Lớp 7" },
  { id: "Lớp 8", label: "Khối Lớp 8" },
  { id: "Lớp 9", label: "Khối Lớp 9" },
  { id: "Khác", label: "Khối khác" }
];

export function detectLessonSubject(lesson: Lesson): string {
  if (lesson.subjectId) return lesson.subjectId;
  const combined = `${lesson.bookName || ""} ${lesson.title || ""} ${lesson.topic || ""}`.toLowerCase();
  
  if (combined.includes("toán") || combined.includes("math") || combined.includes("đại số") || combined.includes("hình học") || combined.includes("số tự nhiên") || combined.includes("phân số") || combined.includes("hằng đẳng thức")) {
    return "math";
  }
  if (combined.includes("tiếng anh") || combined.includes("english") || combined.includes("anh văn") || combined.includes("tenses") || combined.includes("grammar") || combined.includes("conditional") || combined.includes("hiện tại")) {
    return "english";
  }
  if (combined.includes("văn") || combined.includes("ngữ văn") || combined.includes("tiếng việt") || combined.includes("lão hạc") || combined.includes("thơ") || combined.includes("truyện")) {
    return "literature";
  }
  if (combined.includes("khoa học") || combined.includes("khtn") || combined.includes("vật lý") || combined.includes("vật lí") || combined.includes("hóa học") || combined.includes("sinh học") || combined.includes("nước") || combined.includes("quang hợp")) {
    return "science";
  }
  if (combined.includes("lịch sử") || combined.includes("địa lý") || combined.includes("địa lí") || combined.includes("sử") || combined.includes("địa") || combined.includes("amazon") || combined.includes("phù nam")) {
    return "social";
  }
  if (combined.includes("tin học") || combined.includes("tin") || combined.includes("công nghệ") || combined.includes("python") || combined.includes("lập trình") || combined.includes("thuật toán")) {
    return "informatics";
  }
  if (combined.includes("công dân") || combined.includes("gdcd") || combined.includes("đạo đức")) {
    return "civic";
  }
  return "other";
}

export function normalizeLessonGrade(rawGrade: string = ""): string {
  const g = rawGrade.toLowerCase();
  if (g.includes("6")) return "Lớp 6";
  if (g.includes("7")) return "Lớp 7";
  if (g.includes("8")) return "Lớp 8";
  if (g.includes("9")) return "Lớp 9";
  return "Khác";
}

/**
 * Phân loại Độ khó bài học (Dễ / Trung bình / Khó) dựa trên nội dung, khối lớp và chủ đề
 */
export function detectLessonDifficulty(lesson: Lesson): {
  level: LessonDifficultyLevel;
  shortLabel: string;
  className: string;
} {
  const titleAndTopic = `${lesson.title || ""} ${lesson.topic || ""}`.toLowerCase();
  const content = lesson.content || "";
  const normGrade = normalizeLessonGrade(lesson.grade);

  if (
    titleAndTopic.includes("nâng cao") ||
    titleAndTopic.includes("chinh phục") ||
    titleAndTopic.includes("hằng đẳng thức") ||
    titleAndTopic.includes("vận dụng cao") ||
    normGrade === "Lớp 8" ||
    normGrade === "Lớp 9" ||
    content.length >= 2800
  ) {
    return {
      level: "Khó",
      shortLabel: "Nâng cao",
      className: "bg-rose-50 text-rose-700 border-rose-200"
    };
  }

  if (
    titleAndTopic.includes("phân biệt") ||
    titleAndTopic.includes("vận dụng") ||
    titleAndTopic.includes("so sánh") ||
    normGrade === "Lớp 7" ||
    content.length >= 1650
  ) {
    return {
      level: "Trung bình",
      shortLabel: "Trung bình",
      className: "bg-amber-50 text-amber-700 border-amber-200"
    };
  }

  return {
    level: "Dễ",
    shortLabel: "Cơ bản",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200"
  };
}

/**
 * Phân loại Loại nội dung chính của bài học (Lý thuyết / Bài tập / Tóm tắt)
 */
export function detectLessonContentType(lesson: Lesson): {
  type: LessonContentType;
  icon: string;
  className: string;
} {
  const titleAndTopic = `${lesson.title || ""} ${lesson.topic || ""}`.toLowerCase();
  const content = (lesson.content || "").toLowerCase();

  // 1. Tóm tắt & Công thức
  if (
    titleAndTopic.includes("tóm tắt") ||
    titleAndTopic.includes("hằng đẳng thức") ||
    titleAndTopic.includes("công thức") ||
    titleAndTopic.includes("phân biệt") ||
    titleAndTopic.includes("so sánh") ||
    titleAndTopic.includes("sơ đồ") ||
    content.includes("bảng hệ thống công thức") ||
    content.includes("bảng so sánh chi tiết")
  ) {
    return {
      type: "Tóm tắt",
      icon: "⚡",
      className: "bg-purple-50 text-purple-800 border-purple-200"
    };
  }

  // 2. Bài tập & Vận dụng
  if (
    titleAndTopic.includes("bài tập") ||
    titleAndTopic.includes("luyện tập") ||
    titleAndTopic.includes("thử thách") ||
    titleAndTopic.includes("chinh phục") ||
    titleAndTopic.includes("vận dụng") ||
    titleAndTopic.includes("ôn tập") ||
    content.includes("bài tập củng cố") ||
    content.includes("thử thách siêu tốc")
  ) {
    return {
      type: "Bài tập",
      icon: "✍️",
      className: "bg-indigo-50 text-indigo-800 border-indigo-200"
    };
  }

  // 3. Lý thuyết trọng tâm
  return {
    type: "Lý thuyết",
    icon: "📖",
    className: "bg-sky-50 text-sky-800 border-sky-200"
  };
}

/**
 * Renders subject icon cleanly without broken Windows flag glyphs ("GB")
 */
export function renderSubjectBadgeIcon(sub: { id: string; icon: string }): string {
  if (sub.id === "english" || sub.icon === "🔤") return "EN";
  if (sub.id === "all") return "ALL";
  if (sub.id === "math") return "∑";
  if (sub.id === "literature") return "VĂN";
  if (sub.id === "science") return "KHTN";
  if (sub.id === "social") return "SỬ";
  if (sub.id === "informatics") return "TIN";
  if (sub.id === "civic") return "GDCD";
  return "•";
}

interface LessonLibraryFilterBarProps {
  selectedSubject: string;
  onSelectSubject: (subId: string) => void;
  selectedGrade: string;
  onSelectGrade: (grade: string) => void;
  statusFilter: "all" | "completed" | "incomplete" | "pinned";
  onSelectStatus: (status: "all" | "completed" | "incomplete" | "pinned") => void;
  difficultyFilter: "all" | LessonDifficultyLevel;
  onSelectDifficulty: (diff: "all" | LessonDifficultyLevel) => void;
  contentTypeFilter: "all" | LessonContentType;
  onSelectContentType: (type: "all" | LessonContentType) => void;
  onResetFilters: () => void;
  filteredCount: number;
  totalCount: number;
}

export default function LessonLibraryFilterBar({
  selectedSubject,
  onSelectSubject,
  selectedGrade,
  onSelectGrade,
  statusFilter,
  onSelectStatus,
  difficultyFilter,
  onSelectDifficulty,
  contentTypeFilter,
  onSelectContentType,
  onResetFilters,
  filteredCount,
  totalCount,
}: LessonLibraryFilterBarProps) {
  const advancedCount = Number(difficultyFilter !== "all") + Number(contentTypeFilter !== "all") + Number(statusFilter !== "all" && statusFilter !== "pinned");
  const filtered = selectedSubject !== "all" || selectedGrade !== "all" || statusFilter === "pinned" || advancedCount > 0;

  return (
    <section aria-label="Bộ lọc bài học" className="ss-card space-y-3 p-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="grid min-w-0 gap-1 text-xs font-semibold">
          Lớp
          <select className="ss-select" value={selectedGrade} onChange={(event) => onSelectGrade(event.target.value)}>
            {GRADE_OPTIONS.map((grade) => <option key={grade.id} value={grade.id}>{grade.id === "all" ? "Tất cả lớp" : grade.id}</option>)}
          </select>
        </label>
        <label className="grid min-w-0 gap-1 text-xs font-semibold">
          Môn học
          <select className="ss-select" value={selectedSubject} onChange={(event) => onSelectSubject(event.target.value)}>
            {SUBJECT_DEFINITIONS.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
          </select>
        </label>
      </div>
      <details className="ss-disclosure">
        <summary className="ss-disclosure-title">
          Bộ lọc khác{advancedCount > 0 ? ` (${advancedCount})` : ""}
        </summary>
        <div className="grid gap-3 pb-2 sm:grid-cols-3">
          <label className="grid min-w-0 gap-1 text-xs font-semibold">
            Trạng thái
            <select className="ss-select" value={statusFilter} onChange={(event) => onSelectStatus(event.target.value as LessonLibraryFilterBarProps["statusFilter"])}>
              <option value="all">Tất cả bài</option>
              <option value="completed">Đã học</option>
              <option value="incomplete">Chưa học</option>
              <option value="pinned">Đã lưu</option>
            </select>
          </label>
          <label className="grid min-w-0 gap-1 text-xs font-semibold">
            Loại bài
            <select className="ss-select" value={contentTypeFilter} onChange={(event) => onSelectContentType(event.target.value as LessonLibraryFilterBarProps["contentTypeFilter"])}>
              {CONTENT_TYPE_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
          </label>
          <label className="grid min-w-0 gap-1 text-xs font-semibold">
            Độ khó
            <select className="ss-select" value={difficultyFilter} onChange={(event) => onSelectDifficulty(event.target.value as LessonLibraryFilterBarProps["difficultyFilter"])}>
              {DIFFICULTY_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
            </select>
          </label>
        </div>
      </details>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <p role="status" className="text-slate-600">{filteredCount}/{totalCount} bài học</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="ss-action-outline"
            aria-pressed={statusFilter === "pinned"}
            onClick={() => onSelectStatus(statusFilter === "pinned" ? "all" : "pinned")}
          >
            Đã lưu
          </button>
          {filtered && <button type="button" className="ss-action-outline" onClick={onResetFilters}>Xóa bộ lọc</button>}
        </div>
      </div>
    </section>
  );
}

