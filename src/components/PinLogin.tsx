// "Tên đăng nhập + mã PIN": sign in on any device without the Google pop-up. Under the hood it is a Firebase
// email/password login added to the student's Google account. The name is their Gmail (typing just the part
// before @gmail.com is enough) because Firebase ties a password to the account's own email: a made-up name
// would replace the Gmail and break parent linking. The password is the 6-digit PIN; Firebase slows down
// repeated wrong PINs.
import { useState } from "react";
import { EmailAuthProvider, linkWithCredential, signInWithEmailAndPassword, updatePassword } from "firebase/auth";
import { KeyRound, RefreshCw, X } from "lucide-react";
import { auth } from "../firebase";

const toEmail = (raw: string) => {
  const s = raw.trim().toLowerCase();
  return s.includes("@") ? s : s + "@gmail.com";
};
const shortName = (email: string) => (email.endsWith("@gmail.com") ? email.slice(0, -10) : email);
const validPin = (pin: string) => /^\d{6}$/.test(pin);

const errText = (code: string) =>
  ({
    "auth/invalid-credential": "Sai tên đăng nhập hoặc mã PIN.",
    "auth/wrong-password": "Sai tên đăng nhập hoặc mã PIN.",
    "auth/user-not-found": "Sai tên đăng nhập hoặc mã PIN.",
    "auth/too-many-requests": "Nhập sai nhiều lần quá. Bạn đợi vài phút rồi thử lại nhé.",
    "auth/invalid-email": "Tên Gmail chưa đúng, bạn kiểm tra lại nhé.",
    "auth/requires-recent-login": "Bạn đăng xuất rồi đăng nhập lại, sau đó đổi mã PIN nhé.",
    "auth/network-request-failed": "Không có mạng. Bạn kiểm tra kết nối rồi thử lại.",
  })[code] || "Chưa làm được, bạn thử lại nhé.";

const input = "min-h-[48px] w-full rounded-2xl border-2 border-[#b2ebe2] bg-white px-4 text-base font-bold text-[#134e4a] outline-none focus:border-[#0d9488]";

function PinInput({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  return (
    <input
      id={id}
      type="password"
      inputMode="numeric"
      autoComplete="current-password"
      maxLength={6}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
      className={`${input} tracking-[0.5em]`}
    />
  );
}

/** Sign-in screen: name + PIN. */
export function PinLoginDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !validPin(pin)) return setErr("Bạn nhập tên Gmail và mã PIN 6 số nhé.");
    setBusy(true);
    setErr("");
    try {
      await signInWithEmailAndPassword(auth, toEmail(name), pin);
      onClose();
    } catch (x: any) {
      setErr(errText(x?.code));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="pin-login-title" className="fixed inset-0 z-[400] flex items-center justify-center bg-slate-950/55 p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-3 rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="pin-login-title" className="flex items-center gap-2 font-display text-xl font-black text-[#134e4a]">
            <KeyRound className="h-5 w-5" aria-hidden /> Đăng nhập bằng mã PIN
          </h2>
          <button type="button" onClick={onClose} aria-label="Đóng" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#f0fdfa]">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <label htmlFor="pin-login-name" className="block text-sm font-bold text-[#0f766e]">Tên đăng nhập (Gmail của bạn)</label>
        <input id="pin-login-name" inputMode="email" placeholder="tenem@gmail.com" autoComplete="username" autoCapitalize="none" value={name} onChange={(e) => setName(e.target.value)} className={input} />
        <label htmlFor="pin-login-pin" className="block text-sm font-bold text-[#0f766e]">Mã PIN (6 số)</label>
        <PinInput id="pin-login-pin" value={pin} onChange={setPin} />
        {err && <p role="alert" className="rounded-2xl bg-rose-50 p-3 text-sm font-bold text-rose-800">{err}</p>}
        <button type="submit" disabled={busy} className="ss-btn-grad flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl font-black text-white disabled:opacity-60">
          {busy && <RefreshCw className="h-5 w-5 animate-spin" aria-hidden />}
          Vào học
        </button>
      </form>
    </div>
  );
}

/** Tài khoản card: set the PIN once (signed in with Google), or change it. */
export function PinAccountSetting() {
  const user = auth.currentUser;
  const email = user?.email?.toLowerCase() || "";
  const [has, setHas] = useState(() => !!user?.providerData.some((p) => p.providerId === "password"));
  const [pin, setPin] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!user || !email) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validPin(pin)) return setMsg({ ok: false, text: "Mã PIN gồm đúng 6 số." });
    setBusy(true);
    setMsg(null);
    try {
      if (has) await updatePassword(user, pin);
      else await linkWithCredential(user, EmailAuthProvider.credential(email, pin));
      setPin("");
      setOpen(false);
      setMsg({ ok: true, text: has ? "Đã đổi mã PIN." : `Xong! Máy khác: chọn “Đăng nhập bằng mã PIN”, nhập ${shortName(email)} và mã PIN.` });
      setHas(true);
    } catch (x: any) {
      setMsg({ ok: false, text: errText(x?.code) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border border-[#b2ebe2] bg-[#f0fdfa] p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0f766e]">
          <KeyRound className="h-6 w-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 className="font-black text-[#134e4a]">Đăng nhập bằng mã PIN</h3>
          <p className="break-all text-xs leading-relaxed text-slate-600">
            {has ? <>Tên đăng nhập: <strong className="text-[#134e4a]">{shortName(email)}</strong></> : "Để vào học trên máy khác bằng tên Gmail và mã PIN."}
          </p>
        </div>
      </div>
      {open ? (
        <form onSubmit={save} className="space-y-2">
          <label htmlFor="pin-new-pin" className="block text-sm font-bold text-[#0f766e]">{has ? "Mã PIN mới (6 số)" : "Mã PIN (6 số)"}</label>
          <PinInput id="pin-new-pin" value={pin} onChange={setPin} />
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="min-h-[44px] flex-1 rounded-xl bg-[#0d9488] px-4 text-sm font-black text-white hover:bg-[#0f766e] disabled:opacity-60">
              Lưu
            </button>
            <button type="button" onClick={() => setOpen(false)} className="min-h-[44px] rounded-xl border-2 border-[#b2ebe2] bg-white px-4 text-sm font-bold text-[#0f766e]">
              Huỷ
            </button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => { setOpen(true); setMsg(null); }} className="min-h-[44px] rounded-xl bg-[#0d9488] px-4 text-sm font-black text-white hover:bg-[#0f766e]">
          {has ? "Đổi mã PIN" : "Tạo mã PIN"}
        </button>
      )}
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`rounded-xl p-2.5 text-sm font-bold ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
          {msg.text}
        </p>
      )}
    </section>
  );
}
