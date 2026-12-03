// Cài đặt as its own page (like Google / VioEdu account settings): a list of sections on the left
// (on phones: the list first, then the picked section), one short row per option on the right.
import { useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { HeartHandshake, ArrowLeft, Bell, ChevronRight, Lock, Palette, ShieldCheck, Sparkles, X } from "lucide-react";
import SupportSettingsCard from "./support/SupportSettingsCard";
import QuickLookupSetting from "../features/dictionary/QuickLookupSetting";
import { FaceUnlockSetting } from "./FaceUnlock";
import { PinAccountSetting } from "./PinLogin";
import { useSupportNeed } from "../lib/support/profile";
import { setMotionOn, useMotionOn } from "../lib/motionPref";

type Section = "support" | "look" | "notify" | "security" | "privacy";

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      data-toggle-badge
      onClick={() => onChange(!on)}
      className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full transition-colors ${on ? "bg-[#0d9488]" : "bg-slate-300"}`}
    >
      <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${on ? "translate-x-7" : "translate-x-1"}`} />
    </button>
  );
}

function Row({ title, on, onChange, children }: { title: string; on: boolean; onChange: (v: boolean) => void; children?: ReactNode }) {
  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[15px] font-bold text-[#134e4a]">{title}</span>
        <Switch on={on} onChange={onChange} label={title} />
      </div>
      {children}
    </div>
  );
}

/** White card holding rows, with a thin line between them (Google settings style). */
const Card = ({ children }: { children: ReactNode }) => (
  <div className="divide-y divide-[#ccfbf1] overflow-hidden rounded-2xl border border-[#b2ebe2] bg-white">{children}</div>
);

export interface SettingsPanelProps {
  panelRef: React.RefObject<HTMLDivElement | null>;
  supportMode: boolean;
  user: User | null;
  onClose: () => void;
  onOpenTour: () => void;
  dark: boolean;
  onDark: () => void;
  glass: boolean;
  onGlass: (v: boolean) => void;
  spotlight: boolean;
  onSpotlight: () => void;
  reminder: { enabled: boolean; time: string; toggleReminder: (v: boolean) => void; updateTime: (t: string) => void };
  prefs: { streakAlerts: boolean; questAlerts: boolean; soundEffects: boolean };
  onPref: (k: "streakAlerts" | "questAlerts" | "soundEffects", v: boolean) => void;
  onTestNotify: () => void;
}

export default function SettingsPanel(p: SettingsPanelProps) {
  const need = useSupportNeed();
  const motion = useMotionOn();
  const motionRow = <Row title="Hiệu ứng chuyển động" on={motion} onChange={setMotionOn} />;
  const sections: { id: Section; label: string; icon: typeof Bell }[] = [
    { id: "support", label: "Hỗ trợ học tập", icon: HeartHandshake },
    ...(p.supportMode ? [] : [{ id: "look" as const, label: "Giao diện", icon: Palette }]),
    { id: "notify", label: "Thông báo", icon: Bell },
    { id: "security", label: "Bảo mật và đăng nhập", icon: Lock },
    { id: "privacy", label: "Quyền riêng tư", icon: ShieldCheck },
  ];
  // phones start on the list; wide screens show the first section right away
  const [open, setOpen] = useState<Section | null>(() => (window.innerWidth >= 768 ? "support" : null));
  const current = sections.find((s) => s.id === open);
  const name = p.user?.displayName?.split(" ").pop() || "bạn";

  return (
    <div
      ref={p.panelRef}
      data-settings-modal="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-[100] flex flex-col bg-[#f0fdfa] animate-fade-in"
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-[#b2ebe2] bg-white px-3 py-2 sm:px-5">
        <button
          type="button"
          onClick={() => (open && window.innerWidth < 768 ? setOpen(null) : p.onClose())}
          aria-label={open && window.innerWidth < 768 ? "Về danh sách cài đặt" : "Đóng cài đặt"}
          className="flex h-11 w-11 items-center justify-center rounded-full text-[#0f766e] hover:bg-[#f0fdfa]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </button>
        <h2 id="settings-modal-title" className="font-display text-xl font-black text-[#134e4a]">
          Cài đặt
        </h2>
        <button type="button" onClick={p.onClose} aria-label="Đóng cài đặt" className="ml-auto flex h-11 w-11 items-center justify-center rounded-full text-[#0f766e] hover:bg-[#f0fdfa]">
          <X className="h-5 w-5" aria-hidden />
        </button>
      </header>

      <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1">
        <nav aria-label="Mục cài đặt" className={`${open ? "hidden md:block" : "block"} w-full shrink-0 overflow-y-auto p-3 md:w-72 md:border-r md:border-[#b2ebe2]`}>
          <ul className="space-y-1">
            {sections.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={open === id ? "page" : undefined}
                  data-toggle-badge
                  onClick={() => setOpen(id)}
                  className={`flex min-h-[52px] w-full items-center gap-3 rounded-full px-4 text-left text-[15px] font-bold transition ${
                    open === id ? "bg-[#ccfbf1] text-[#134e4a]" : "text-[#0f766e] hover:bg-white"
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
          <main className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 text-left sm:p-6">
            <h3 className="font-display text-2xl font-black text-[#134e4a]">{current.label}</h3>

            {open === "support" && (
              <>
                <SupportSettingsCard />
                {!p.supportMode && <QuickLookupSetting />}
                <button
                  type="button"
                  onClick={p.onOpenTour}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-[#b2ebe2] bg-white px-4 text-sm font-extrabold text-[#0f766e] hover:bg-[#ccfbf1]"
                >
                  <Sparkles className="h-4 w-4" aria-hidden /> Xem hướng dẫn sử dụng
                </button>
                {/* "Giao diện" is hidden in support mode, so its switch sits here, last and in its own card:
                    it is separate from the support profile's "Bớt hiệu ứng" (either one turning motion off wins) */}
                {p.supportMode && <Card>{motionRow}</Card>}
              </>
            )}

            {open === "look" && (
              <Card>
                <Row title="Chế độ tối" on={p.dark} onChange={p.onDark} />
                <Row title="Thanh công cụ kính mờ" on={p.glass} onChange={p.onGlass} />
                <Row title="Làm sáng tab khi di chuột" on={p.spotlight} onChange={p.onSpotlight} />
                {motionRow}
              </Card>
            )}

            {open === "notify" && (
              <>
                <Card>
                  <Row title="Nhắc giờ học mỗi ngày" on={p.reminder.enabled} onChange={p.reminder.toggleReminder}>
                    {p.reminder.enabled && (
                      <label className="mt-2 flex items-center justify-between gap-3 text-sm font-bold text-[#0f766e]">
                        Giờ nhắc
                        <input
                          type="time"
                          value={p.reminder.time}
                          onChange={(e) => p.reminder.updateTime(e.target.value)}
                          className="rounded-xl border border-[#b2ebe2] bg-[#f0fdfa] px-3 py-1.5 font-mono text-sm font-extrabold text-[#134e4a]"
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
                  className="min-h-[44px] w-full rounded-2xl border border-[#b2ebe2] bg-white text-sm font-extrabold text-[#0f766e] hover:bg-[#ccfbf1]"
                >
                  Gửi thử thông báo
                </button>
              </>
            )}

            {open === "security" &&
              (!p.user ? (
                <p className="rounded-2xl border border-[#b2ebe2] bg-white p-4 text-sm font-bold text-[#0f766e]">Bạn đăng nhập để dùng phần này nhé.</p>
              ) : (
                <>
                  <Card>
                    <div className="px-4 py-3">
                      <p className="text-xs font-bold text-slate-500">Tài khoản</p>
                      <p className="break-all text-[15px] font-bold text-[#134e4a]">{p.user.email || p.user.displayName}</p>
                    </div>
                  </Card>
                  {/* each mode has its own way in: face for khó vận động, PIN for khó nghe, Google for everyone else */}
                  {need === "motor" && <FaceUnlockSetting uid={p.user.uid} name={p.user.displayName?.trim() || name} />}
                  {need === "hearing" && <PinAccountSetting />}
                  {!need && <p className="px-1 text-sm text-slate-600">Bạn đăng nhập bằng Google. Mật khẩu do Google quản lý.</p>}
                </>
              ))}

            {open === "privacy" && (
              <Card>
                {[
                  "Bài học, điểm và tiến độ lưu trong tài khoản của bạn để học trên máy khác.",
                  "Khuôn mặt: chỉ lưu số đo hình dạng, không lưu ảnh. Bạn tắt ở mục Bảo mật là xoá ngay.",
                  "SmartStudy không lưu ghi âm hay video từ micro và camera.",
                  "Bạn bè không xem được cài đặt hỗ trợ của bạn.",
                ].map((t) => (
                  <p key={t} className="px-4 py-3 text-[15px] leading-relaxed text-[#134e4a]">
                    {t}
                  </p>
                ))}
              </Card>
            )}
          </main>
        )}
      </div>
    </div>
  );
}
