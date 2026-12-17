// "Hộp công cụ": các công cụ nhỏ hỗ trợ học tập. 5 công cụ chuyển từ thư mục "công cụ tool/"
// (essaychecker, formulabank, quickshare, textcleaner, vănbản) + 4 công cụ mới.
import React, { Suspense, useEffect, useState } from "react";
import { OPEN_TOOL_EVENT, TOOLS_LAST_KEY } from "./openTool";
import LiftCard from "../../components/LiftCard";
import {
  ArrowLeft,
  Atom,
  BookMarked,
  Calculator,
  ChevronRight,
  Eraser,
  FileText,
  Languages,
  Loader2,
  PencilRuler,
  Ruler,
  Search,
  MessagesSquare,
  Share2,
  SpellCheck,
  Sigma,
  Sparkles,
  } from "lucide-react";

const EssayChecker = React.lazy(() => import("./essay/App"));
const FormulaBank = React.lazy(() => import("./formula/App"));
const QuickShare = React.lazy(() => import("./quickshare/App"));
const TextCleaner = React.lazy(() => import("./textcleaner/App"));
const DocumentTools = React.lazy(() => import("./document/App"));
const GradeCalculator = React.lazy(() => import("./grades/GradeCalculator"));
const PeriodicTable = React.lazy(() => import("./periodic/PeriodicTable"));
const EquationSolver = React.lazy(() => import("./equation/EquationSolver"));
const UnitConverter = React.lazy(() => import("./units/UnitConverter"));
// Tra từ & Dịch và Vẽ hình nháp vẫn là trang riêng của app; trong hộp công cụ chúng được mở ngay tại chỗ
const DictionaryPage = React.lazy(() => import("../dictionary/DictionaryPage"));
const GeoMathBoard = React.lazy(() => import("../geomath/GeoMathBoard"));
const DictionaryTool = () => (
  <div className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-5 sm:py-5">
    <DictionaryPage />
  </div>
);
const GeoMathTool = () => (
  <div className="px-3 py-4 sm:px-5 sm:py-5">
    <GeoMathBoard />
  </div>
);

const ConversationBoard = React.lazy(() => import("./conversation/ConversationBoard"));

type ToolId = "grades" | "equation" | "periodic" | "units" | "formula" | "dictionary" | "geomath" | "conversation" | "essay" | "textcleaner" | "document" | "quickshare";

interface ToolDef {
  id: ToolId;
  name: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
  /** light gradient (amber): dark text instead of white */
  ink?: boolean;
  ai?: boolean;
  isNew?: boolean;
  Comp: React.ComponentType;
}

// Gradient cards (template .cc). Light ends darkened so white 13px text keeps >= 4.5:1; amber uses dark ink (#1F2937, 6.8:1+)
const BLUE = "from-[#4675c7] to-[#243c6e]";
const TEAL = "from-[#237f84] to-[#0f6a73]";
const GREEN = "from-[#26805f] to-[#0d6a53]";
const ORANGE = "from-[#c84f14] to-[#9a3412]";
const SKY = "from-[#3579b2] to-[#225b8e]";
const AMBER = "from-[#fbbf24] to-[#f59e0b]";

const TOOLS: ToolDef[] = [
  { id: "grades", name: "Tính điểm TB", desc: "Điểm TB môn, học kỳ, cả năm theo Thông tư 22 và điểm thi cuối kỳ cần đạt.", icon: Calculator, tint: GREEN, isNew: true, Comp: GradeCalculator },
  { id: "equation", name: "Giải phương trình", desc: "Bậc nhất, bậc hai (Δ, Vi-ét), hệ 2 ẩn — hiện lời giải từng bước.", icon: Sigma, tint: BLUE, isNew: true, Comp: EquationSolver },
  { id: "periodic", name: "Bảng tuần hoàn", desc: "118 nguyên tố, cấu hình electron, hoá trị và máy tính khối lượng mol.", icon: Atom, tint: AMBER, ink: true, isNew: true, Comp: PeriodicTable },
  { id: "units", name: "Đổi đơn vị", desc: "Độ dài, khối lượng, diện tích, thể tích, tốc độ, nhiệt độ, năng lượng…", icon: Ruler, tint: ORANGE, isNew: true, Comp: UnitConverter },
  { id: "formula", name: "Sổ công thức", desc: "Tra công thức Toán, Lý, Hoá, Anh; che đáp án để tự kiểm tra.", icon: BookMarked, tint: SKY, Comp: FormulaBank },
  { id: "geomath", name: "Vẽ hình nháp", desc: "Bảng vẽ hình học: điểm, đường thẳng, đường tròn, đa giác, đo góc và độ dài.", icon: PencilRuler, tint: TEAL, Comp: GeoMathTool },
  { id: "dictionary", name: "Tra từ và Dịch", desc: "Từ điển Anh–Việt, phát âm, dịch câu, chụp ảnh để dịch và sổ từ ôn tập.", icon: Languages, tint: BLUE, ai: true, Comp: DictionaryTool },
  { id: "conversation", name: "Trò chuyện 2 chiều", desc: "Một máy cho hai người: nói thành chữ thật to, gõ chữ thì máy đọc to. Giúp bạn khiếm thính trò chuyện với cả nhóm.", icon: MessagesSquare, tint: GREEN, isNew: true, Comp: ConversationBoard },
  { id: "essay", name: "Rà soát bài viết", desc: "Bắt lỗi chính tả, dấu câu, câu dài, lặp từ; đối chiếu ý chính trước khi nộp.", icon: SpellCheck, tint: ORANGE, Comp: EssayChecker },
  { id: "textcleaner", name: "Dọn văn bản", desc: "Dọn chữ copy từ PDF, nối dòng, lọc link, sắp xếp danh sách, dịch.", icon: Eraser, tint: TEAL, ai: true, Comp: TextCleaner },
  { id: "document", name: "PDF và Dịch ảnh", desc: "Chuyển PDF sang Word, chụp màn hình rồi Ctrl+V để đọc và dịch chữ.", icon: FileText, tint: SKY, ai: true, Comp: DocumentTools },
  { id: "quickshare", name: "Chia sẻ nhanh", desc: "Gửi ghi chú, link tài liệu sang máy khác bằng mã 6 kí tự hoặc QR.", icon: Share2, tint: AMBER, ink: true, Comp: QuickShare },
];

type GroupKey = "science" | "writing" | "tracking";
const GROUPS: { key: GroupKey; title: string; ids: ToolId[] }[] = [
  { key: "science", title: "Toán · Lý · Hoá", ids: ["equation", "geomath", "periodic", "units", "formula"] },
  { key: "writing", title: "Ngôn ngữ và tài liệu", ids: ["conversation", "dictionary", "essay", "textcleaner", "document", "quickshare"] },
  { key: "tracking", title: "Theo dõi học tập", ids: ["grades"] },
];

const LAST_KEY = TOOLS_LAST_KEY;

function initialTool(): ToolId | null {
  try {
    if (/[?&](c|p)=/.test(window.location.search)) return "quickshare";
    const v = sessionStorage.getItem(LAST_KEY) as ToolId | null;
    return v && TOOLS.some((t) => t.id === v) ? v : null;
  } catch {
    return null;
  }
}

export default function ToolsHub({ quickActions }: { onNavigateTab?: (tab: string) => void; quickActions?: React.ReactNode }) {
  const [active, setActive] = useState<ToolId | null>(initialTool);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<GroupKey | "all">("all");

  // openTool() while the hub is already on screen
  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<{ id: string }>).detail?.id as ToolId;
      if (TOOLS.some((t) => t.id === id)) setActive(id);
    };
    window.addEventListener(OPEN_TOOL_EVENT, on);
    return () => window.removeEventListener(OPEN_TOOL_EVENT, on);
  }, []);

  useEffect(() => {
    try {
      if (active) sessionStorage.setItem(LAST_KEY, active);
      else sessionStorage.removeItem(LAST_KEY);
    } catch {
      // ignore
    }
    document.getElementById("main_content_scroll")?.scrollTo({ top: 0 });
  }, [active]);

  const tool = TOOLS.find((t) => t.id === active);

  if (tool) {
    const { Comp, icon: Icon } = tool;
    return (
      <div className="tools-hub-tool flex min-h-full flex-col overflow-clip rounded-2xl border border-slate-200 bg-white max-sm:-mx-3 max-sm:rounded-none max-sm:border-x-0">

        <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-3 py-2 sm:px-5">
          <button
            type="button"
            onClick={() => setActive(null)}
            data-tools-back
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="max-sm:sr-only">Hộp công cụ</span>
          </button>
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br ${tool.ink ? "text-[#1F2937]" : "text-white"} ${tool.tint}`}>
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">{tool.name}</p>
          </div>
        </div>
        <div className="flex-1 bg-slate-50">
          <Suspense
            fallback={
              <div className="grid h-64 place-items-center text-slate-500">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            }
          >
            <Comp />
          </Suspense>
        </div>
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const visible = TOOLS.filter(
    (t) => (filter === "all" || GROUPS.find((g) => g.key === filter)!.ids.includes(t.id)) && (!q || `${t.name} ${t.desc}`.toLowerCase().includes(q))
  );
  // newest first: the conversation board leads
  const featured = [...TOOLS.filter((t) => t.id === "conversation"), ...TOOLS.filter((t) => t.isNew && t.id !== "conversation")];

  return (
    <div className="w-full space-y-6 pb-10">
      <header className="ss-card ss-mint-panel px-5 py-5 sm:px-7">
        <h1 className="ss-page-title">Hộp công cụ học tập</h1>
      </header>

      {quickActions}

      {/* Search + filter chips */}
      <div className="ss-card space-y-3 bg-white p-3 sm:p-4">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm công cụ… (vd: điểm, mol, PDF)"
            aria-label="Tìm công cụ"
            className="h-11 w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none ring-2 ring-transparent placeholder:text-slate-500 focus:ring-[#fbbf24]"
          />
        </label>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {[{ key: "all" as const, title: "Tất cả", ids: TOOLS.map((t) => t.id) }, ...GROUPS].map((g) => (
            <button
              key={g.key}
              type="button"
              onClick={() => setFilter(g.key)}
              aria-pressed={filter === g.key}
              data-toggle-badge
              className={`ss-press inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                filter === g.key ? "ss-btn-grad text-white shadow-sm" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {g.title}
              <span className={`rounded-full px-1.5 text-[11px] ${filter === g.key ? "bg-white/20" : "bg-slate-100 text-slate-600"}`}>{g.ids.length}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Featured (new) tools: quick-open row */}
      {filter === "all" && !q && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <span className="h-2 w-2 rounded-full bg-[#fbbf24]" /> Mới thêm
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {featured.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActive(t.id)}
                  className="ss-press inline-flex min-h-11 items-center gap-2.5 rounded-2xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-4 text-left text-sm font-bold text-slate-900 shadow-sm transition hover:shadow-md"
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${t.ink ? "text-[#1F2937]" : "text-white"} ${t.tint}`}>
                    <Icon aria-hidden className="h-4 w-4" />
                  </span>
                  {t.name}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* All tools: calm white cards, the colour lives in the icon tile only (Claude 11/12, per ChatGPT's review:
          the full-gradient cards and an "offline" badge on every card competed for attention). Offline is the
          default, so only tools that need the network get a label. */}
      <section>
        <h2 className="mb-3 text-base font-bold text-slate-900">
          {q ? `Kết quả cho “${query.trim()}”` : filter === "all" ? "Tất cả công cụ" : GROUPS.find((g) => g.key === filter)!.title}
        </h2>
        {visible.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-600">Không tìm thấy công cụ phù hợp.</p>
        ) : (
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))]">
            {visible.map((t) => {
              const Icon = t.icon;
              const ink = t.ink ? "text-[#1F2937]" : "text-white";
              return (
                // LiftCard is the only motion here (the hover lift lives on its wrapper; the real <button> inside keeps keyboard access)
                <LiftCard key={t.id} className="ss-spot h-full rounded-[20px] [&_.ss-lift-inner]:h-full!">
                  <button
                    type="button"
                    onClick={() => setActive(t.id)}
                    className="ss-press flex h-full min-h-[160px] w-full flex-col gap-3 rounded-[20px] border border-[#ccfbf1] bg-white p-5 text-left shadow-[0_2px_0_#ccfbf1] transition-colors hover:border-[#5eead4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbf24]"
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br shadow-[inset_0_-3px_0_rgba(0,0,0,0.12)] ${ink} ${t.tint}`}>
                        <Icon aria-hidden className="h-6 w-6" />
                      </span>
                      {t.ai && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-800">
                          <Sparkles aria-hidden className="h-3.5 w-3.5" />
                          Cần mạng
                        </span>
                      )}
                    </span>
                    <span className="block">
                      <span className="flex items-center gap-1 text-lg font-bold leading-tight text-[#134e4a]">
                        {t.name}
                        <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-[#0f766e]" />
                      </span>
                      <span className="mt-1.5 block text-base leading-snug text-slate-600">{t.desc}</span>
                    </span>
                  </button>
                </LiftCard>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}
