// A student's first steps after Google sign-in, before the app opens:
//  1. "Thông tin của bạn": name, grade and a parent's Gmail (optional in support mode).
//  2. Wait for the parent: they sign in to SmartStudy with that Gmail (parentInvites) or type the 6-digit
//     code (linkCodes). Either one adds them to the family → this screen closes by itself.
//     After 1 minute the student may go in anyway; the parent is told (family alert). Next start: asks again.
//  Support mode (khó nghe / khó vận động) never waits, and parents do not lock their apps (ParentSync).
//  Nothing is shown offline or while the family is being checked, so the app still opens without internet.
import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, Loader2, LogOut, Mail, RefreshCw } from "lucide-react";
import {
  adoptFamilyFromAccount,
  createLinkCode,
  friendlyCloudError,
  getFamilyId,
  inviteParentByEmail,
  pushFamilyAlert,
  watchFamily,
} from "../lib/familyLink";
import { isSupportActive, useSupportProfile } from "../lib/support/profile";

const INFO_KEY = "smartstudy_student_info_v1";
const SKIP_KEY = "smartstudy_parent_wait_skipped_v1"; // sessionStorage: until the app is closed
const WAIT_MS = 60_000;
const GRADES = ["Lớp 6", "Lớp 7", "Lớp 8", "Lớp 9"];
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

type Info = { uid: string; parentEmail: string };

function readInfo(uid: string): Info | null {
  try {
    const v = JSON.parse(localStorage.getItem(INFO_KEY) || "null");
    return v?.uid === uid ? v : null;
  } catch {
    return null;
  }
}

function saveInfo(info: Info | null) {
  try {
    if (info) localStorage.setItem(INFO_KEY, JSON.stringify(info));
    else localStorage.removeItem(INFO_KEY);
  } catch {
    // storage blocked: the form shows again next time
  }
}

function skippedThisRun() {
  try {
    return sessionStorage.getItem(SKIP_KEY) === "1";
  } catch {
    return false;
  }
}

type User = { uid: string; email?: string | null; displayName?: string | null };

const shell = "fixed inset-0 z-[125] flex items-center justify-center overflow-y-auto bg-gradient-to-br from-[#e0f2fe] via-[#f0fdfa] to-[#fef9c3] p-4";
const card = "w-full max-w-md space-y-4 rounded-3xl border-2 border-[#b2ebe2] bg-white p-6 shadow-xl";
const input = "min-h-[48px] w-full rounded-2xl border-2 border-[#b2ebe2] bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#0d9488] focus:outline-none";
const cta = "ss-btn-grad flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-4 font-display text-base font-black text-white disabled:opacity-60";

export default function StudentGate({
  user,
  studentName,
  grade,
  onProfile,
  onSignOut,
}: {
  user: User;
  studentName: string;
  grade: string;
  onProfile?: (name: string, grade: string) => void;
  onSignOut?: () => void;
}) {
  const support = isSupportActive(useSupportProfile());
  const [info, setInfo] = useState<Info | null>(() => readInfo(user.uid));
  const [linked, setLinked] = useState<boolean | null>(null); // null = still checking (or offline)
  const [justLinked, setJustLinked] = useState(false);
  const [skipped, setSkipped] = useState(skippedThisRun);

  // is a parent in this child's family yet? (re-checked once the form has created the family)
  useEffect(() => {
    if (!navigator.onLine) return;
    let off: (() => void) | undefined;
    let alive = true;
    (async () => {
      if (!getFamilyId()) await adoptFamilyFromAccount(user.uid).catch(() => {});
      const id = getFamilyId();
      if (!alive) return;
      if (!id) return setLinked(false);
      off = watchFamily(
        id,
        (f) => setLinked((was) => {
          const now = !!f?.parentUids?.length;
          if (now && was === false) setJustLinked(true);
          return now;
        }),
        () => setLinked(null)
      );
    })();
    return () => {
      alive = false;
      off?.();
    };
  }, [user.uid, info]);

  useEffect(() => {
    if (!justLinked) return;
    const t = setTimeout(() => setJustLinked(false), 2500);
    return () => clearTimeout(t);
  }, [justLinked]);

  if (justLinked)
    return (
      <div className={shell} role="dialog" aria-modal="true" aria-labelledby="gate-ok">
        <div className={`${card} text-center`}>
          <CheckCircle2 className="mx-auto h-14 w-14 text-[#0d9488]" aria-hidden />
          <h2 id="gate-ok" className="font-display text-2xl font-black text-[#134e4a]">Bố mẹ đã xác nhận!</h2>
          <p className="text-sm text-slate-600">Chúc bạn học vui với SmartStudy.</p>
        </div>
      </div>
    );
  if (linked !== false) return null;
  if (!info)
    return (
      <InfoForm
        user={user}
        defaultName={studentName && studentName !== "Học sinh SmartStudy" ? studentName : user.displayName || ""}
        defaultGrade={grade}
        support={support}
        onDone={(name, g, parentEmail) => {
          onProfile?.(name, g);
          const next = { uid: user.uid, parentEmail };
          saveInfo(next);
          setInfo(next);
        }}
        onSignOut={onSignOut}
      />
    );
  if (support || skipped) return null;
  return (
    <WaitForParent
      studentName={studentName || user.displayName || "Học sinh"}
      parentEmail={info.parentEmail}
      onEditEmail={() => {
        saveInfo(null);
        setInfo(null);
      }}
      onSkip={() => {
        try {
          sessionStorage.setItem(SKIP_KEY, "1");
        } catch {
          // ignore
        }
        setSkipped(true);
      }}
      onSignOut={onSignOut}
    />
  );
}

function InfoForm({
  user,
  defaultName,
  defaultGrade,
  support,
  onDone,
  onSignOut,
}: {
  user: User;
  defaultName: string;
  defaultGrade: string;
  support: boolean;
  onDone: (name: string, grade: string, parentEmail: string) => void;
  onSignOut?: () => void;
}) {
  const [name, setName] = useState(defaultName);
  const [grade, setGrade] = useState(GRADES.includes(defaultGrade) ? defaultGrade : "");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    const mail = email.trim().toLowerCase();
    if (!n) return setErr("Hãy nhập tên của bạn.");
    if (!grade) return setErr("Hãy chọn lớp của bạn.");
    if (!mail && !support) return setErr("Hãy nhập Gmail của bố mẹ.");
    if (mail && !isEmail(mail)) return setErr("Gmail chưa đúng, bạn kiểm tra lại nhé.");
    if (mail && mail === (user.email || "").toLowerCase()) return setErr("Đây là Gmail của chính bạn. Hãy nhập Gmail của bố mẹ.");
    setErr(null);
    setBusy(true);
    try {
      if (mail) await inviteParentByEmail(mail, n);
      onDone(n, grade, mail);
    } catch (e2) {
      setErr(friendlyCloudError(e2));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={shell} role="dialog" aria-modal="true" aria-labelledby="gate-info-title">
      <form className={card} onSubmit={submit} noValidate>
        <div>
          <h2 id="gate-info-title" className="font-display text-2xl font-black text-[#134e4a]">Thông tin của bạn</h2>
          <p className="mt-1 text-sm text-slate-600">Điền một lần để bắt đầu học.</p>
        </div>

        <div className="space-y-1">
          <label htmlFor="gate-name" className="block text-sm font-black text-[#0f766e]">Tên của bạn</label>
          <input id="gate-name" className={input} value={name} onChange={(e) => setName(e.target.value.slice(0, 80))} autoComplete="name" placeholder="Nguyễn Văn An" />
        </div>

        <div role="group" aria-labelledby="gate-grade-label" className="space-y-1">
          <p id="gate-grade-label" className="text-sm font-black text-[#0f766e]">Lớp</p>
          <div className="grid grid-cols-4 gap-2">
            {GRADES.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={grade === g}
                onClick={() => setGrade(g)}
                className={`min-h-[48px] rounded-xl border-2 text-sm font-black transition ${grade === g ? "border-[#0d9488] bg-[#0d9488] text-white" : "border-[#b2ebe2] bg-[#f0fdfa] text-[#0f766e] hover:border-[#0d9488]"}`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="gate-parent-email" className="block text-sm font-black text-[#0f766e]">
            Gmail của bố mẹ{support && <span className="font-bold text-slate-500"> (không bắt buộc)</span>}
          </label>
          <input
            id="gate-parent-email"
            type="email"
            inputMode="email"
            autoComplete="off"
            className={input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby="gate-parent-email-hint"
          />
          <p id="gate-parent-email-hint" className="text-xs text-slate-600">
            {support
              ? "Bố mẹ đăng nhập SmartStudy bằng Gmail này là xem được việc học của bạn."
              : "Bố mẹ đăng nhập SmartStudy bằng Gmail này để xác nhận, rồi bạn vào học được ngay."}
          </p>
        </div>

        {err && (
          <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm font-bold text-rose-800">
            {err}
          </p>
        )}

        <button type="submit" disabled={busy} className={cta}>
          {busy && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
          Tiếp tục
        </button>
        {onSignOut && (
          <button type="button" onClick={onSignOut} className="mx-auto flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#0f766e] underline underline-offset-4">
            <LogOut className="h-4 w-4" aria-hidden />
            Đăng nhập tài khoản khác
          </button>
        )}
      </form>
    </div>
  );
}

function WaitForParent({
  studentName,
  parentEmail,
  onEditEmail,
  onSkip,
  onSignOut,
}: {
  studentName: string;
  parentEmail: string;
  onEditEmail: () => void;
  onSkip: () => void;
  onSignOut?: () => void;
}) {
  const [code, setCode] = useState<{ code: string; expiresAt: number } | null>(null);
  const [codeErr, setCodeErr] = useState(false);
  const [left, setLeft] = useState(WAIT_MS);
  const [now, setNow] = useState(Date.now());

  const newCode = () => {
    setCodeErr(false);
    createLinkCode(studentName).then(setCode, () => setCodeErr(true));
  };
  useEffect(newCode, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const start = Date.now();
    const t = setInterval(() => {
      setNow(Date.now());
      setLeft(Math.max(0, WAIT_MS - (Date.now() - start)));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  // a code lives 15 minutes: make a fresh one when it runs out
  useEffect(() => {
    if (code && now > code.expiresAt) newCode();
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps

  const skip = () => {
    const id = getFamilyId();
    if (id)
      pushFamilyAlert(id, { at: Date.now(), kind: "account", text: `${studentName} đã vào học khi bố mẹ chưa xác nhận tài khoản.` }).catch(() => {});
    onSkip();
  };

  return (
    <div className={shell} role="dialog" aria-modal="true" aria-labelledby="gate-wait-title">
      <div className={card}>
        <div className="text-center">
          <Clock className="mx-auto h-12 w-12 text-[#0d9488]" aria-hidden />
          <h2 id="gate-wait-title" className="mt-2 font-display text-2xl font-black text-[#134e4a]">Chờ bố mẹ xác nhận</h2>
          <p className="mt-1 text-sm text-slate-600">Bố mẹ làm một trong hai cách dưới đây. Xong là máy này tự vào học.</p>
        </div>

        <ol className="space-y-3 text-sm text-slate-700">
          <li className="rounded-2xl border border-[#ccfbf1] bg-[#f0fdfa] p-3">
            <span className="flex items-center gap-1.5 font-black text-[#0f766e]">
              <Mail className="h-4 w-4" aria-hidden /> Cách 1: đăng nhập bằng Gmail
            </span>
            Bố mẹ mở SmartStudy, chọn <strong>Phụ huynh</strong>, đăng nhập Google bằng{" "}
            {parentEmail ? <strong className="break-all text-[#134e4a]">{parentEmail}</strong> : "Gmail của bố mẹ"}.
          </li>
          <li className="rounded-2xl border border-[#ccfbf1] bg-[#f0fdfa] p-3">
            <span className="font-black text-[#0f766e]">Cách 2: nhập mã</span>
            <br />
            Ở mục Phụ huynh, bố mẹ chọn nhập mã kết nối:
            {code ? (
              <span aria-live="polite" className="mt-2 block text-center font-mono text-3xl font-black tracking-[0.3em] text-[#134e4a]">
                {code.code}
              </span>
            ) : codeErr ? (
              <button type="button" onClick={newCode} className="mt-2 flex items-center gap-1.5 font-bold text-[#0f766e] underline underline-offset-4">
                <RefreshCw className="h-4 w-4" aria-hidden /> Chưa tạo được mã, thử lại
              </button>
            ) : (
              <Loader2 className="mx-auto mt-2 h-6 w-6 animate-spin text-[#0d9488]" aria-label="Đang tạo mã" />
            )}
          </li>
        </ol>

        {left > 0 ? (
          <p className="text-center text-xs text-slate-500" aria-live="off">
            Chưa liên lạc được bố mẹ? Sau {Math.ceil(left / 1000)} giây bạn có thể vào học trước.
          </p>
        ) : (
          <div className="space-y-1">
            <button type="button" onClick={skip} className="flex min-h-[48px] w-full items-center justify-center rounded-2xl border-2 border-[#0d9488] bg-white px-4 font-black text-[#0f766e] hover:bg-[#f0fdfa]">
              Vào học trước
            </button>
            <p className="text-center text-xs font-bold text-amber-800">SmartStudy sẽ báo cho bố mẹ là bạn vào học khi chưa xác nhận.</p>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-x-4">
          <button type="button" onClick={onEditEmail} className="min-h-[44px] text-sm font-bold text-[#0f766e] underline underline-offset-4">
            Sửa Gmail của bố mẹ
          </button>
          {onSignOut && (
            <button type="button" onClick={onSignOut} className="min-h-[44px] text-sm font-bold text-[#0f766e] underline underline-offset-4">
              Đăng xuất
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
