// Student's "Báo cáo học tập": only what the parent sent or changed from their own app (messages, time limits,
// support settings, remote lock). Parents sign in with their own account and get ParentHome, so there is no
// parent sign-in here.
import React, { useEffect, useMemo, useState } from "react";
import { Bell, ChevronRight, Clock, HeartHandshake, Lock, MessageCircle } from "lucide-react";
import type { UserProgress, Lesson, QuizAttempt } from "../types";
import { getAccountRole, getFamilyId, watchFamily, type FamilyDoc } from "../lib/familyLink";

const SEEN_KEY = "smartstudy_parent_inbox_seen_v1";
const SEEN_EVENT = "smartstudy-parent-inbox-seen";

type Item = { id: string; at: number; kind: "message" | "limits" | "support" | "lock"; title: string; text: string; reply?: string };

const readSeen = () => {
  try {
    return Number(localStorage.getItem(SEEN_KEY) || 0);
  } catch {
    return 0;
  }
};

function toItems(f: FamilyDoc | null): Item[] {
  if (!f) return [];
  const items: Item[] = (f.messages || []).map((m) => ({ id: `m:${m.id}`, at: m.at, kind: "message", title: `Lời nhắn từ ${m.from}`, text: m.text, reply: m.reply }));
  const s = f.settings;
  if (s?.updatedAt) {
    const study = s.appLimitEnabled ? `${s.appDailyMinutes} phút mỗi ngày, mỗi lần ${s.appSessionMinutes} phút` : "không giới hạn";
    items.push({ id: `s:${s.updatedAt}`, at: s.updatedAt, kind: "limits", title: "Phụ huynh đã đổi thời gian học", text: `Học trên SmartStudy: ${study}. Trò chơi: ${s.gameDailyMinutes} phút mỗi ngày, mỗi lần ${s.gameSessionMinutes} phút.` });
  }
  if (f.support?.updatedAt) {
    items.push({ id: `h:${f.support.updatedAt}`, at: f.support.updatedAt, kind: "support", title: `${f.support.by || "Phụ huynh"} đã đổi cài đặt Hỗ trợ học tập`, text: "Bạn vẫn tự chỉnh lại được trong Cài đặt." });
  }
  const l = f.remoteLock;
  if (l?.at) {
    items.push({ id: `l:${l.id}`, at: l.at, kind: "lock", title: `${l.by || "Phụ huynh"} đã khoá máy`, text: l.reason || (l.active ? "Máy đang được khoá." : "Máy đã được mở lại.") });
  }
  return items.sort((a, b) => b.at - a.at);
}

/** Live list of what the parent sent / changed, plus how many came after the student last looked. */
function useParentInbox() {
  const [familyId, setFamilyId] = useState<string | null>(() => getFamilyId());
  const [family, setFamily] = useState<FamilyDoc | null>(null);
  const [seen, setSeen] = useState(readSeen);
  const isParent = getAccountRole() === "parent";

  useEffect(() => {
    if (isParent) return;
    const check = () => setFamilyId(getFamilyId());
    const t = window.setInterval(check, 15_000);
    window.addEventListener("smartstudy-family-linked", check);
    const sync = () => setSeen(readSeen());
    window.addEventListener(SEEN_EVENT, sync);
    return () => {
      window.clearInterval(t);
      window.removeEventListener("smartstudy-family-linked", check);
      window.removeEventListener(SEEN_EVENT, sync);
    };
  }, [isParent]);

  useEffect(() => {
    if (!familyId || isParent) return;
    return watchFamily(familyId, setFamily, () => {});
  }, [familyId, isParent]);

  const items = useMemo(() => toItems(family), [family]);
  const markSeen = () => {
    const last = items[0]?.at || 0;
    if (last <= readSeen()) return;
    try {
      localStorage.setItem(SEEN_KEY, String(last));
    } catch {
      // storage blocked: the banner shows again next visit, harmless
    }
    window.dispatchEvent(new Event(SEEN_EVENT));
  };
  return { items, unseen: items.filter((i) => i.at > seen).length, seen, markSeen };
}

const ICONS = { message: MessageCircle, limits: Clock, support: HeartHandshake, lock: Lock };

const when = (at: number) =>
  new Date(at).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });

function StudentParentInbox() {
  const { items, seen, markSeen } = useParentInbox();
  const [firstSeen] = useState(seen); // keep the "Mới" marks while this page is open
  useEffect(() => {
    if (items.length) markSeen();
  }, [items[0]?.at]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section aria-labelledby="parent-inbox-title" className="mx-auto max-w-3xl rounded-3xl border border-[#b2ebe2] bg-white p-5 shadow-xs sm:p-6">
      <h1 id="parent-inbox-title" className="ss-page-title">
        Lời nhắn từ phụ huynh
      </h1>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">Chưa có lời nhắn hay thay đổi nào từ phụ huynh.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((i) => {
            const Icon = ICONS[i.kind];
            return (
              <li key={i.id} className="flex gap-3 rounded-2xl border border-[#ccfbf1] bg-[#f0fdfa] p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0f766e]">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 text-sm font-black text-[#134e4a]">
                    {i.title}
                    {i.at > firstSeen && <span className="rounded-full bg-[#fbbf24] px-2 py-0.5 text-[11px] font-black text-[#134e4a]">Mới</span>}
                  </p>
                  <p className="mt-1 text-base text-slate-800">{i.text}</p>
                  {i.reply && <p className="mt-1 text-sm text-slate-600">Bạn đã trả lời: “{i.reply}”</p>}
                  <p className="mt-1 text-xs text-slate-500">{when(i.at)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Home-screen notice when the parent sent or changed something since the student last looked. */
export function ParentInboxBanner({ onOpen }: { onOpen: () => void }) {
  const { items, unseen } = useParentInbox();
  if (!unseen) return null;
  const latest = items[0];
  return (
    <button
      type="button"
      onClick={onOpen}
      className="mx-auto mb-4 flex w-full max-w-5xl items-center gap-3 rounded-2xl border-2 border-[#fbbf24] bg-[#fffbeb] px-4 py-3 text-left shadow-xs hover:bg-[#fef3c7]"
    >
      <Bell className="h-6 w-6 shrink-0 text-[#b45309]" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-black text-[#134e4a]">{unseen > 1 ? `Phụ huynh có ${unseen} thông báo mới` : latest.title}</span>
        <span className="block truncate text-sm text-slate-700">{latest.text}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1 text-sm font-black text-[#0f766e]">
        Xem <ChevronRight className="h-4 w-4" aria-hidden />
      </span>
    </button>
  );
}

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

export default function ParentTeacherPortal({ user, onLogin }: ParentTeacherPortalProps) {
  if (!user) {
    return (
      <div className="animate-fade-in pb-16">
        <section
          aria-labelledby="parent-guest-title"
          className="mx-auto max-w-2xl rounded-3xl border border-[#b2ebe2] bg-white p-6 text-center shadow-xs sm:p-8"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0fdfa] text-[#0f766e]">
            <Lock className="h-7 w-7" aria-hidden />
          </div>
          <h1 id="parent-guest-title" className="ss-page-title">
            Báo cáo phụ huynh cần đăng nhập
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
            Bạn đang dùng chế độ Khách nên chưa thể đồng bộ báo cáo học tập hoặc nhận lời nhắn từ phụ huynh. Hãy đăng nhập tài khoản để xem báo cáo và kết nối gia đình.
          </p>
          {onLogin && (
            <button
              type="button"
              onClick={onLogin}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl bg-[#0f766e] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#134e4a] whitespace-nowrap cursor-pointer"
            >
              Đăng nhập ngay
            </button>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="animate-fade-in pb-16">
      <StudentParentInbox />
    </div>
  );
}
