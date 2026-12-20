// "Hướng dẫn sử dụng": the first time a student signs in, walk them through the main parts of the app.
// Everything around the part being shown is dimmed and blurred. Steps are read aloud automatically only when
// "Đọc to" is on in Hỗ trợ học tập; otherwise the "Nghe lại" button reads on demand. "khó nghe" mode never plays sound.
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Volume2, X } from "lucide-react";
import { useSupportNeed, useSupportProfile } from "../lib/support/profile";
import { speakVi, stopSpeaking } from "../features/tools/conversation/speakVi";

const DONE_KEY = "smartstudy_tour_done";
/** Fire this window event to show the guide again (button in Cài đặt). */
export const OPEN_TOUR_EVENT = "smartstudy:open-tour";

// target: CSS selectors, first one on screen wins (support mode lists items without the groups)
type Step = { target?: string[]; title: string; text: string };

const STEPS: Step[] = [
  { title: "Chào bạn!", text: "Mình là Smile. Mình sẽ chỉ bạn các phần chính của ứng dụng nhé." },
  { target: ['[data-tour="dashboard"]'], title: "Trang chủ", text: "Bấm vào đây để về trang chủ, xem bài đang học và tiến độ của bạn." },
  { target: ['[data-tour="learn"]', '[data-tour="group-hoc-tap"]'], title: "Học bài và Ôn tập", text: "Trong nhóm Học tập: nhập môn học hoặc chủ đề, Smile tóm tắt bài và tạo câu hỏi ôn cho bạn." },
  { target: ['[data-tour="group-hoc-tap"]', '[data-tour="knowledge-map"]'], title: "Học tập", text: "Bản đồ tri thức trực quan, Podcast nghe bài học và Trợ lý AI để hỏi bài." },
  { target: ['[data-tour="group-luyen-tap"]', '[data-tour="quiz"]'], title: "Luyện tập", text: "Luyện đề, thẻ ghi nhớ Flashcard, Đấu trường với Boss và Bảng vàng xếp hạng." },
  { target: ['[data-tour="group-giai-tri"]'], title: "Giải trí", text: "Trò chơi học tập và Cửa hàng đổi phần thưởng." },
  { target: ['[data-tour="group-cong-cu"]'], title: "Công cụ", text: "Hộp công cụ, Tra từ và Dịch, Vẽ hình học." },
  { target: ['[data-tour="group-phu-huynh"]'], title: "Phụ huynh", text: "Dành cho bố mẹ: theo dõi việc học và Khoá học tập." },
  { target: ['[data-tour="group-tai-khoan"]', '[data-tour="profile"]'], title: "Tài khoản", text: "Hồ sơ và thành tích của bạn." },
  { target: ['[data-tour="tools-menu"]'], title: "Tiện ích", text: "Ghi chú nhanh, hẹn giờ học, chia sẻ, Tải app, bật/tắt hiệu ứng và Cài đặt." },
  { target: ['#app_root header [data-nav-button="settings"]', '[data-tour="settings-trigger"]', '[data-tour="group-tai-khoan"]'], title: "Cài đặt", text: "Hỗ trợ học tập, thông báo, bảo mật và đăng nhập, xem lại hướng dẫn này." },
  { title: "Xong rồi!", text: "Chúc bạn học vui. Muốn xem lại, bạn vào Cài đặt và bấm Xem hướng dẫn sử dụng." },
];

const visible = (sels?: string[]) => {
  for (const sel of sels || []) {
    const el = document.querySelector<HTMLElement>(sel);
    const r = el?.getBoundingClientRect();
    if (el && r && r.width > 0 && r.height > 0) return el;
  }
  return null;
};
// another popup (e.g. "Bạn cần hỗ trợ gì khi học?") goes first; the guide waits until it is closed
const otherDialogOpen = () => !!document.querySelector('[aria-modal="true"]:not([data-tour-root]), [role="dialog"]:not([data-tour-root])');

export function GuidedTour({ enabled }: { enabled: boolean }) {
  const need = useSupportNeed();
  const talk = need !== "hearing";
  const profile = useSupportProfile();
  const autoRead = talk && profile.readAloud; // auto-reading surprised students (2026-12-10)
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [paused, setPaused] = useState(false);
  const shown = open && !paused;

  // another popup (e.g. "Bạn cần hỗ trợ gì khi học?") may open at the same time: wait behind it
  useEffect(() => {
    if (!open) return;
    const check = () => setPaused(otherDialogOpen());
    check();
    const t = window.setInterval(check, 600);
    return () => window.clearInterval(t);
  }, [open]);

  // first sign-in shows it once; the Cài đặt button can always bring it back
  useEffect(() => {
    if (!enabled) return;
    let done = false;
    try {
      done = localStorage.getItem(DONE_KEY) === "1";
    } catch {}
    const t = done ? 0 : window.setTimeout(() => { setI(0); setOpen(true); }, 1500);
    const show = () => { setI(0); setOpen(true); };
    window.addEventListener(OPEN_TOUR_EVENT, show);
    return () => { window.clearTimeout(t); window.removeEventListener(OPEN_TOUR_EVENT, show); };
  }, [enabled]);

  // steps whose part isn't on screen (phone layout, support mode's shorter menu) are skipped
  const steps = open ? STEPS.filter((s) => !s.target || visible(s.target)) : [];
  const step = steps[Math.min(i, steps.length - 1)];
  const last = i >= steps.length - 1;

  const close = useCallback(() => {
    stopSpeaking();
    setOpen(false);
    try {
      localStorage.setItem(DONE_KEY, "1");
    } catch {}
  }, []);

  useLayoutEffect(() => {
    if (!open || !step) return;
    const el = visible(step.target);
    el?.scrollIntoView({ block: "nearest" });
    const measure = () => setRect(el ? el.getBoundingClientRect() : null);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open, step]);

  const say = useCallback(() => {
    if (talk && step) void speakVi(`${step.title}. ${step.text}`);
  }, [talk, step]);

  useEffect(() => {
    if (!shown) return;
    if (autoRead) say();
    return () => stopSpeaking();
  }, [shown, i, say, autoRead]);

  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") last ? close() : setI((n) => n + 1);
      else if (e.key === "ArrowLeft") setI((n) => Math.max(0, n - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shown, last, close]);

  if (!shown || !step) return null;

  const pad = 8;
  const hole = rect && {
    x: Math.max(0, rect.left - pad),
    y: Math.max(0, rect.top - pad),
    w: rect.width + pad * 2,
    h: rect.height + pad * 2,
  };
  const W = window.innerWidth;
  const H = window.innerHeight;
  const cardW = Math.min(need === "hearing" ? 400 : 360, W - 32);
  // card beside the highlighted part (right of the sidebar, under the top bar), else centred
  let cardStyle: React.CSSProperties = { left: (W - cardW) / 2, top: Math.max(16, H / 2 - 150) };
  if (hole) {
    const right = hole.x + hole.w + 16;
    if (right + cardW <= W - 16) cardStyle = { left: right, top: Math.min(Math.max(16, hole.y), H - 300) };
    else cardStyle = { left: Math.min(Math.max(16, hole.x + hole.w - cardW), W - cardW - 16), top: Math.min(hole.y + hole.h + 16, H - 300) };
  }
  const shade = "fixed bg-slate-900/55 backdrop-blur-[3px] transition-all duration-300";

  return (
    <div data-tour-root className="fixed inset-0 z-[var(--z-tour,340)]" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text">
      {hole ? (
        <>
          <div className={shade} style={{ left: 0, top: 0, width: W, height: hole.y }} />
          <div className={shade} style={{ left: 0, top: hole.y + hole.h, width: W, bottom: 0 }} />
          <div className={shade} style={{ left: 0, top: hole.y, width: hole.x, height: hole.h }} />
          <div className={shade} style={{ left: hole.x + hole.w, top: hole.y, right: 0, height: hole.h }} />
          <div
            className="pointer-events-none fixed rounded-2xl ring-4 ring-[#fbbf24] shadow-[0_0_24px_rgba(251,191,36,0.7)] transition-all duration-300"
            style={{ left: hole.x, top: hole.y, width: hole.w, height: hole.h }}
          />
        </>
      ) : (
        <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-[3px]" />
      )}

      <div className="fixed rounded-3xl border border-[#b2ebe2] bg-white p-5 shadow-2xl" style={{ ...cardStyle, width: cardW }}>
        <button
          type="button"
          onClick={close}
          aria-label="Bỏ qua hướng dẫn"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="flex items-start gap-3 pr-8">
          {!hole && <img src="/mascots/whale/great.webp" alt="" className="h-16 w-16 shrink-0 object-contain" />}
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#0f766e]">
              Hướng dẫn {i + 1}/{steps.length}
            </p>
            <h2 id="tour-title" className={`font-display font-extrabold text-[#134e4a] ${need === "hearing" ? "text-2xl" : "text-xl"}`}>
              {step.title}
            </h2>
          </div>
        </div>
        <p id="tour-text" className={`mt-2 leading-relaxed text-slate-700 ${need === "hearing" ? "text-lg" : "text-[15px]"}`}>
          {step.text}
        </p>
        <div className="mt-4 flex items-center gap-2">
          {talk && (
            <button type="button" onClick={say} aria-label="Nghe lại" className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#b2ebe2] text-[#0f766e] hover:bg-[#f0fdfa]">
              <Volume2 className="h-5 w-5" />
            </button>
          )}
          {i > 0 && (
            <button type="button" onClick={() => setI(i - 1)} className="flex h-11 items-center gap-1 rounded-xl border border-[#b2ebe2] px-3 text-sm font-bold text-[#0f766e] hover:bg-[#f0fdfa]">
              <ArrowLeft className="h-4 w-4" /> Trước
            </button>
          )}
          <button
            type="button"
            autoFocus
            onClick={() => (last ? close() : setI(i + 1))}
            className="ss-btn-grad ml-auto flex h-11 items-center gap-1 rounded-xl px-4 text-sm font-extrabold text-white"
          >
            {last ? "Bắt đầu học" : "Tiếp"} {!last && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
