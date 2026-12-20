// Cài đặt as its own page (like Google / VioEdu account settings): a list of sections on the left
// (on phones: the list first, then the picked section), one short row per option on the right.
import { useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import {
  BarChart3,
  HeartHandshake,
  ArrowLeft,
  Bell,
  Check,
  ChevronRight,
  Lock,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Type,
  Layers,
  Loader2,
  Moon,
  Sliders,
  Sun,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import type { Lesson, UserProgress } from "../types";
import SupportSettingsCard from "./support/SupportSettingsCard";
import QuickLookupSetting from "../features/dictionary/QuickLookupSetting";
import { FaceUnlockSetting } from "./FaceUnlock";
import { PinAccountSetting } from "./PinLogin";
import UserReportPanel from "./UserReportPanel";
import { deleteCurrentAccountWithFaceData } from "../lib/faceUnlock";
import { useSupportNeed } from "../lib/support/profile";
import { setMotionOn, useMotionOn } from "../lib/motionPref";
import {
  DEFAULT_UI_DESIGN_PREFS,
  UI_FONTS,
  UI_STYLES,
  UI_THEMES,
  resetUiDesignPrefs,
  updateUiDesignPrefs,
  useColorMode,
  useUiDesignPrefs,
} from "../lib/uiTheme";

type VfxLevel = "high" | "medium" | "low";
type Section = "support" | "look" | "notify" | "security" | "privacy" | "report";

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      data-toggle-badge
      onClick={() => onChange(!on)}
      className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full transition-colors ${on ? "bg-[var(--ss-accent-mid,#0d9488)]" : "bg-slate-300"}`}
    >
      <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${on ? "translate-x-7" : "translate-x-1"}`} />
    </button>
  );
}

function Row({ title, on, onChange, children }: { title: string; on: boolean; onChange: (v: boolean) => void; children?: ReactNode }) {
  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[15px] font-bold text-[var(--ss-deep,#134e4a)]">{title}</span>
        <Switch on={on} onChange={onChange} label={title} />
      </div>
      {children}
    </div>
  );
}

/** White card holding rows, with a thin line between them (Google settings style). */
const Card = ({ children }: { children: ReactNode }) => (
  <div className="divide-y divide-[var(--ss-line,#ccfbf1)] overflow-hidden rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)]">
    {children}
  </div>
);

export interface SettingsPanelProps {
  panelRef: React.RefObject<HTMLDivElement | null>;
  initialSection?: Section;
  supportMode: boolean;
  user: User | null;
  progress: UserProgress;
  lessons: Lesson[];
  activeTab: string;
  onRequestSignIn?: () => void;
  onClose: () => void;
  onOpenTour: () => void;
  glass: boolean;
  onGlass: (v: boolean) => void;
  spotlight: boolean;
  onSpotlight: () => void;
  reminder: { enabled: boolean; time: string; toggleReminder: (v: boolean) => void; updateTime: (t: string) => void };
  prefs: { streakAlerts: boolean; questAlerts: boolean; soundEffects: boolean };
  onPref: (k: "streakAlerts" | "questAlerts" | "soundEffects", v: boolean) => void;
  onTestNotify: () => void;
  onAccountDeleted?: () => void;
}

export default function SettingsPanel(p: SettingsPanelProps) {
  const need = useSupportNeed();
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountErr, setDeleteAccountErr] = useState("");
  const motion = useMotionOn();
  const design = useUiDesignPrefs();
  const [colorMode, setColorMode] = useColorMode();
  const [vfxLevel, setVfxLevelState] = useState<VfxLevel>(() => {
    try {
      const saved = localStorage.getItem("smartstudy_vfx_level");
      return saved === "high" || saved === "medium" || saved === "low" ? saved : "medium";
    } catch {
      return "medium";
    }
  });
  const setVfxLevel = (lvl: VfxLevel) => {
    setVfxLevelState(lvl);
    try {
      localStorage.setItem("smartstudy_vfx_level", lvl);
    } catch {}
  };
  const [soundFxOn, setSoundFxState] = useState<boolean>(() => {
    try {
      return localStorage.getItem("smartstudy_sound_fx") === "true";
    } catch {
      return false;
    }
  });
  const setSoundFxOn = (v: boolean) => {
    setSoundFxState(v);
    try {
      localStorage.setItem("smartstudy_sound_fx", String(v));
    } catch {}
  };
  const isCustomDesign =
    design.theme !== DEFAULT_UI_DESIGN_PREFS.theme ||
    design.style !== DEFAULT_UI_DESIGN_PREFS.style ||
    design.font !== DEFAULT_UI_DESIGN_PREFS.font;

  const motionRow = <Row title="Hiệu ứng chuyển động" on={motion} onChange={setMotionOn} />;
  const sections: { id: Section; label: string; icon: typeof Bell }[] = [
    { id: "support", label: "Hỗ trợ học tập", icon: HeartHandshake },
    ...(p.supportMode ? [] : [{ id: "look" as const, label: "Giao diện", icon: Palette }]),
    { id: "notify", label: "Thông báo", icon: Bell },
    { id: "security", label: "Bảo mật và đăng nhập", icon: Lock },
    { id: "privacy", label: "Quyền riêng tư", icon: ShieldCheck },
    { id: "report", label: "Báo cáo người dùng", icon: BarChart3 },
  ];
  // phones start on the list; wide screens show the first section right away
  const [open, setOpen] = useState<Section | null>(() => p.initialSection ?? (window.innerWidth >= 768 ? "support" : null));
  const current = sections.find((s) => s.id === open);
  const name = p.user?.displayName?.split(" ").pop() || "bạn";

  return (
    <div
      ref={p.panelRef}
      data-settings-modal="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-[100] flex flex-col bg-[var(--ss-canvas,#f0fdfa)] animate-fade-in"
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] px-3 py-2 sm:px-5">
        <button
          type="button"
          onClick={() => (open && window.innerWidth < 768 ? setOpen(null) : p.onClose())}
          aria-label={open && window.innerWidth < 768 ? "Về danh sách cài đặt" : "Đóng cài đặt"}
          className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--ss-accent,#0f766e)] hover:bg-[var(--ss-soft,#f0fdfa)] cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </button>
        <h2 id="settings-modal-title" className="font-display text-xl font-black text-[var(--ss-deep,#134e4a)]">
          Cài đặt
        </h2>
        <button
          type="button"
          onClick={p.onClose}
          aria-label="Đóng cài đặt"
          className="ml-auto flex h-11 w-11 items-center justify-center rounded-full text-[var(--ss-accent,#0f766e)] hover:bg-[var(--ss-soft,#f0fdfa)] cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </header>

      <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1">
        <nav aria-label="Mục cài đặt" className={`${open ? "hidden md:block" : "block"} w-full shrink-0 overflow-y-auto p-3 md:w-72 md:border-r md:border-[var(--ss-border,#b2ebe2)]`}>
          <ul className="space-y-1">
            {sections.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={open === id ? "page" : undefined}
                  data-toggle-badge
                  onClick={() => setOpen(id)}
                  className={`flex min-h-[52px] w-full items-center gap-3 rounded-full px-4 text-left text-[15px] font-bold transition cursor-pointer ${
                    open === id
                      ? "bg-[var(--ss-pill,#ccfbf1)] text-[var(--ss-deep,#134e4a)]"
                      : "text-[var(--ss-accent,#0f766e)] hover:bg-[var(--ss-surface,#ffffff)]"
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden />
                  <span className="flex-1">{label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 md:hidden" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {current && (
          <main className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 text-left sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-black text-[var(--ss-deep,#134e4a)]">{current.label}</h3>
              {open === "look" && isCustomDesign && (
                <button
                  type="button"
                  onClick={() => resetUiDesignPrefs()}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] px-3 py-1.5 text-xs font-extrabold text-[var(--ss-accent,#0f766e)] hover:bg-[var(--ss-soft,#f0fdfa)] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                  Đặt lại mặc định
                </button>
              )}
            </div>

            {open === "support" && (
              <>
                <SupportSettingsCard />
                {!p.supportMode && <QuickLookupSetting />}
                <button
                  type="button"
                  onClick={p.onOpenTour}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] px-4 text-sm font-extrabold text-[var(--ss-accent,#0f766e)] hover:bg-[var(--ss-pill,#ccfbf1)] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" aria-hidden /> Xem hướng dẫn sử dụng
                </button>
                {/* "Giao diện" is hidden in support mode, so its switch sits here, last and in its own card:
                    it is separate from the support profile's "Bớt hiệu ứng" (either one turning motion off wins) */}
                {p.supportMode && <Card>{motionRow}</Card>}
              </>
            )}

            {open === "look" && (
              <div className="space-y-4">
                {/* 0. Chế độ hiển thị (Sáng / Tối) & Mức độ hiệu ứng (FX196 / FX199) */}
                <section className="rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] p-4 space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      {colorMode === "dark" ? (
                        <Moon className="h-4 w-4 text-[var(--ss-accent,#0f766e)]" aria-hidden />
                      ) : (
                        <Sun className="h-4 w-4 text-[var(--ss-accent,#0f766e)]" aria-hidden />
                      )}
                      <div>
                        <h4 className="text-[15px] font-extrabold text-[var(--ss-deep,#134e4a)]">Chế độ Sáng / Tối</h4>
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          Chuyển đổi tức thì giữa nền Sáng dịu mắt và nền Tối bảo vệ mắt buổi tối
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(
                        [
                          { id: "light", label: "Giao diện Sáng", desc: "Tươi sáng, rõ nét ban ngày", icon: Sun },
                          { id: "dark", label: "Giao diện Tối", desc: "Dịu mắt khi học buổi tối", icon: Moon },
                        ] as const
                      ).map((opt) => {
                        const Icon = opt.icon;
                        const active = colorMode === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            data-color-mode-choice={opt.id}
                            onClick={() => setColorMode(opt.id)}
                            className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                              active
                                ? "border-[var(--ss-accent,#0f766e)] bg-[var(--ss-soft,#f0fdfa)] shadow-xs"
                                : "border-slate-200/90 dark:border-[#243848] bg-white dark:bg-[#172532] hover:border-slate-300"
                            }`}
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--ss-pill,#ccfbf1)] text-[var(--ss-accent,#0f766e)]">
                              <Icon className="h-4 w-4" aria-hidden />
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-tight">{opt.label}</p>
                              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 leading-snug">{opt.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-[var(--ss-line,#ccfbf1)] pt-4 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <Sliders className="h-4 w-4 text-[var(--ss-accent,#0f766e)]" aria-hidden />
                      <div>
                        <h4 className="text-[15px] font-extrabold text-[var(--ss-deep,#134e4a)]">Mức độ hiệu ứng</h4>
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          Tùy chỉnh mật độ hạt VFX, hiệu ứng 3D và chuyển động phù hợp cấu hình máy
                        </p>
                      </div>
                    </div>
                    <div role="radiogroup" aria-label="Mức độ hiệu ứng" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {(
                        [
                          { id: "high" as VfxLevel, label: "Tối đa", desc: "Đầy đủ VFX, 3D & hạt mịn" },
                          { id: "medium" as VfxLevel, label: "Cân bằng", desc: "Mượt mà, tiết kiệm pin" },
                          { id: "low" as VfxLevel, label: "Tối giản", desc: "Siêu nhẹ, giảm chuyển động" },
                        ] as const
                      ).map((lvl) => {
                        const active = vfxLevel === lvl.id;
                        return (
                          <button
                            key={lvl.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            data-vfx-level-choice={lvl.id}
                            onClick={() => setVfxLevel(lvl.id)}
                            className={`flex flex-col gap-0.5 rounded-2xl border-2 px-3.5 py-2.5 text-left transition cursor-pointer ${
                              active
                                ? "border-[var(--ss-accent,#0f766e)] bg-[var(--ss-soft,#f0fdfa)]"
                                : "border-slate-200/90 dark:border-[#243848] bg-white dark:bg-[#172532] hover:border-slate-300"
                            }`}
                          >
                            <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{lvl.label}</span>
                            <span className="text-xs text-slate-600 dark:text-slate-400">{lvl.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>

                {/* 1. Light-Mode Color Themes */}
                <section className="rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Palette className="h-4 w-4 text-[var(--ss-accent,#0f766e)]" aria-hidden />
                    <div>
                      <h4 className="text-[15px] font-extrabold text-[var(--ss-deep,#134e4a)]">Chủ đề màu sắc</h4>
                      <p className="text-xs font-medium text-slate-600">
                        Chọn bảng màu dịu mắt, tương phản rõ để học bài lâu không bị mỏi mắt
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {UI_THEMES.map((theme) => {
                      const active = design.theme === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          aria-pressed={active}
                          data-ui-theme-choice={theme.id}
                          onClick={() => updateUiDesignPrefs({ theme: theme.id })}
                          className={`group relative flex flex-col gap-2.5 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                            active
                              ? "border-[var(--ss-accent,#0f766e)] bg-[var(--ss-soft,#f0fdfa)] shadow-xs"
                              : "border-slate-200/90 bg-white hover:border-slate-300"
                          }`}
                        >
                          {/* Mini visual interface preview */}
                          <div
                            className="h-16 w-full overflow-hidden rounded-xl border p-2 flex flex-col justify-between"
                            style={{ backgroundColor: theme.canvas, borderColor: theme.border }}
                            aria-hidden="true"
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className="h-2.5 w-14 rounded-full"
                                style={{ backgroundColor: theme.accent }}
                              />
                              <span
                                className="h-2.5 w-6 rounded-full"
                                style={{ backgroundColor: theme.border }}
                              />
                            </div>
                            <div
                              className="flex items-center justify-between rounded-lg border px-2 py-1.5"
                              style={{ backgroundColor: theme.surface, borderColor: theme.border }}
                            >
                              <div className="space-y-1">
                                <span
                                  className="block h-1.5 w-16 rounded-full"
                                  style={{ backgroundColor: theme.deep }}
                                />
                                <span
                                  className="block h-1.5 w-10 rounded-full opacity-55"
                                  style={{ backgroundColor: theme.accent }}
                                />
                              </div>
                              <span
                                className="h-4 w-4 rounded-md"
                                style={{ backgroundColor: theme.soft, border: `1.5px solid ${theme.accent}` }}
                              />
                            </div>
                          </div>

                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-slate-900 leading-tight">{theme.name}</p>
                              <p className="mt-0.5 text-xs text-slate-600 leading-snug">{theme.tagline}</p>
                            </div>
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                                active
                                  ? "border-transparent text-white"
                                  : "border-slate-300 bg-white text-transparent"
                              }`}
                              style={active ? { backgroundColor: theme.accent } : undefined}
                            >
                              <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden />
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 2. Card & Surface Design Styles */}
                <section className="rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[var(--ss-accent,#0f766e)]" aria-hidden />
                    <div>
                      <h4 className="text-[15px] font-extrabold text-[var(--ss-deep,#134e4a)]">Phong cách thẻ &amp; bề mặt</h4>
                      <p className="text-xs font-medium text-slate-600">
                        Thay đổi kiểu viền thẻ bài học, nút bấm và nền trang học tập
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {UI_STYLES.map((st) => {
                      const active = design.style === st.id;
                      const previewClass =
                        st.id === "clay"
                          ? "rounded-2xl border-2 border-[var(--ss-border,#b2ebe2)] shadow-[0_4px_0_var(--ss-ledge,#cfe7e1)]"
                          : st.id === "minimal"
                          ? "rounded-xl border border-slate-200 shadow-sm"
                          : "rounded-lg border-[1.5px] border-slate-400/70 bg-[radial-gradient(#cbd5e1_0.8px,transparent_0.8px)] [background-size:10px_10px]";
                      return (
                        <button
                          key={st.id}
                          type="button"
                          aria-pressed={active}
                          data-ui-style-choice={st.id}
                          onClick={() => updateUiDesignPrefs({ style: st.id })}
                          className={`flex flex-col gap-2.5 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                            active
                              ? "border-[var(--ss-accent,#0f766e)] bg-[var(--ss-soft,#f0fdfa)]"
                              : "border-slate-200/90 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div className="flex h-12 items-center justify-center rounded-xl bg-[var(--ss-canvas,#f6fcfb)] px-3" aria-hidden="true">
                            <div className={`flex h-8 w-full items-center justify-between bg-white px-2.5 ${previewClass}`}>
                              <span className="h-2 w-12 rounded-full bg-[var(--ss-deep,#134e4a)]" />
                              <span className="h-3.5 w-7 rounded-md bg-[var(--ss-accent,#0f766e)]" />
                            </div>
                          </div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-slate-900 leading-tight">{st.name}</p>
                              <p className="mt-0.5 text-xs text-slate-600 leading-snug">{st.tagline}</p>
                            </div>
                            {active && (
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--ss-accent,#0f766e)] text-white">
                                <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden />
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 3. Typography Presets */}
                <section className="rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Type className="h-4 w-4 text-[var(--ss-accent,#0f766e)]" aria-hidden />
                    <div>
                      <h4 className="text-[15px] font-extrabold text-[var(--ss-deep,#134e4a)]">Kiểu chữ học tập</h4>
                      <p className="text-xs font-medium text-slate-600">
                        Cả 3 phông đều hỗ trợ dấu tiếng Việt chuẩn, rõ nét
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {UI_FONTS.map((f) => {
                      const active = design.font === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          aria-pressed={active}
                          data-ui-font-choice={f.id}
                          onClick={() => updateUiDesignPrefs({ font: f.id })}
                          className={`flex flex-col gap-1.5 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                            active
                              ? "border-[var(--ss-accent,#0f766e)] bg-[var(--ss-soft,#f0fdfa)]"
                              : "border-slate-200/90 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-base font-bold text-[var(--ss-deep,#134e4a)]"
                              style={{ fontFamily: f.sampleFont }}
                            >
                              Aa · Tiếng Việt
                            </span>
                            {active && (
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--ss-accent,#0f766e)] text-white">
                                <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden />
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-extrabold text-slate-900 leading-tight">{f.name}</p>
                          <p className="text-xs text-slate-600 leading-snug">{f.tagline}</p>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 4. Toolbar, Sound FX & Motion toggles */}
                <Card>
                  <Row title="Thanh công cụ kính mờ" on={p.glass} onChange={p.onGlass} />
                  <Row title="Làm sáng tab khi di chuột" on={p.spotlight} onChange={p.onSpotlight} />
                  {need !== "hearing" && (
                    <Row title="Âm thanh hiệu ứng nhẹ (Sound FX)" on={soundFxOn} onChange={setSoundFxOn}>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
                        <span>Mặc định tắt để giữ không gian yên tĩnh khi học bài.</span>
                      </p>
                    </Row>
                  )}
                  {motionRow}
                </Card>
              </div>
            )}

            {open === "notify" && (
              <>
                <Card>
                  <Row title="Nhắc giờ học mỗi ngày" on={p.reminder.enabled} onChange={p.reminder.toggleReminder}>
                    {p.reminder.enabled && (
                      <label className="mt-2 flex items-center justify-between gap-3 text-sm font-bold text-[var(--ss-accent,#0f766e)]">
                        Giờ nhắc
                        <input
                          type="time"
                          value={p.reminder.time}
                          onChange={(e) => p.reminder.updateTime(e.target.value)}
                          className="rounded-xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-soft,#f0fdfa)] px-3 py-1.5 font-mono text-sm font-extrabold text-[var(--ss-deep,#134e4a)]"
                        />
                      </label>
                    )}
                  </Row>
                  <Row title="Báo khi sắp mất chuỗi ngày học" on={p.prefs.streakAlerts} onChange={(v) => p.onPref("streakAlerts", v)} />
                  <Row title="Báo nhiệm vụ và phần thưởng" on={p.prefs.questAlerts} onChange={(v) => p.onPref("questAlerts", v)} />
                  {need !== "hearing" && <Row title="Âm thanh thông báo" on={p.prefs.soundEffects} onChange={(v) => p.onPref("soundEffects", v)} />}
                </Card>
                <button
                  type="button"
                  onClick={p.onTestNotify}
                  className="min-h-[44px] w-full rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] text-sm font-extrabold text-[var(--ss-accent,#0f766e)] hover:bg-[var(--ss-pill,#ccfbf1)] cursor-pointer"
                >
                  Gửi thử thông báo
                </button>
              </>
            )}

            {open === "security" &&
              (!p.user ? (
                <p className="rounded-2xl border border-[var(--ss-border,#b2ebe2)] bg-[var(--ss-surface,#ffffff)] p-4 text-sm font-bold text-[var(--ss-accent,#0f766e)]">
                  Bạn đăng nhập để dùng phần này nhé.
                </p>
              ) : (
                <>
                  <Card>
                    <div className="px-4 py-3">
                      <p className="text-xs font-bold text-slate-500">Tài khoản</p>
                      <p className="break-all text-[15px] font-bold text-[var(--ss-deep,#134e4a)]">{p.user.email || p.user.displayName}</p>
                    </div>
                  </Card>
                  {/* Đăng nhập bằng khuôn mặt khả dụng cho mọi học sinh đã đăng nhập (có hỏi đồng ý và xoá được ngay) */}
                  <FaceUnlockSetting uid={p.user.uid} name={p.user.displayName?.trim() || name} />
                  {need === "hearing" && <PinAccountSetting />}
                  {!need && <p className="px-1 text-sm text-slate-600">Bạn đăng nhập bằng Google. Mật khẩu do Google quản lý.</p>}

                  {/* Xoá tài khoản: tự động xoá luôn dữ liệu khuôn mặt (Storage + Firestore + thiết bị) */}
                  <section className="space-y-2.5 rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
                    <h3 className="text-sm font-black text-rose-900">Xoá tài khoản</h3>
                    <p className="text-xs leading-relaxed text-rose-800">
                      Khi xoá tài khoản, hệ thống sẽ xoá luôn toàn bộ dữ liệu khuôn mặt (ảnh mã hoá trên đám mây và thông tin nhận diện) cùng hồ sơ của bạn.
                    </p>
                    {!confirmDeleteAccount ? (
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteAccountErr("");
                          setConfirmDeleteAccount(true);
                        }}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-rose-300 bg-white px-4 text-xs font-bold text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                        Xoá tài khoản và dữ liệu khuôn mặt
                      </button>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={deletingAccount}
                          onClick={() => setConfirmDeleteAccount(false)}
                          className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700"
                        >
                          Huỷ
                        </button>
                        <button
                          type="button"
                          disabled={deletingAccount}
                          onClick={async () => {
                            if (!p.user) return;
                            setDeletingAccount(true);
                            setDeleteAccountErr("");
                            const res = await deleteCurrentAccountWithFaceData(p.user);
                            setDeletingAccount(false);
                            if (res.ok) {
                              setConfirmDeleteAccount(false);
                              p.onAccountDeleted?.();
                            } else {
                              setDeleteAccountErr(res.error || "Chưa xoá được tài khoản lúc này.");
                            }
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-black text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          {deletingAccount ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Trash2 className="h-4 w-4" aria-hidden />}
                          Xác nhận xoá vĩnh viễn
                        </button>
                      </div>
                    )}
                    {deleteAccountErr && <p role="alert" className="text-xs font-bold text-rose-800">{deleteAccountErr}</p>}
                  </section>
                </>
              ))}

            {open === "privacy" && (
              <Card>
                {[
                  "Bài học, điểm và tiến độ lưu trong tài khoản của bạn để học trên máy khác.",
                  "Khuôn mặt: chỉ lưu khi bạn bấm đồng ý. Ảnh được cắt sát mặt, xoá vị trí và mã hoá AES-256-GCM; bạn có thể xem hoặc xoá ngay ở mục Bảo mật và đăng nhập.",
                  "Smile không lưu ghi âm hay video từ micro và camera, và không gửi ảnh khuôn mặt cho bên thứ ba hay AI.",
                  "Bạn bè không xem được cài đặt hỗ trợ của bạn.",
                ].map((t) => (
                  <p key={t} className="px-4 py-3 text-[15px] leading-relaxed text-[var(--ss-deep,#134e4a)]">
                    {t}
                  </p>
                ))}
              </Card>
            )}

            {open === "report" && (
              <UserReportPanel
                user={p.user}
                progress={p.progress}
                lessons={p.lessons}
                activeTab={p.activeTab}
                onRequestSignIn={p.onRequestSignIn}
              />
            )}
          </main>
        )}
      </div>
    </div>
  );
}
