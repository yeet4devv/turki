import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { api, errMsg } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const Field = ({ label, ...p }) => (
  <label className="block">
    <span className="text-xs font-mono tracking-[0.2em] text-slate-400">{label}</span>
    <input {...p} className="mt-2 w-full bg-transparent border-b border-white/15 focus:border-[#D4AF37] outline-none py-3 text-white text-base transition-colors placeholder:text-slate-500" />
  </label>
);

const GoldBtn = ({ loading, children, ...p }) => (
  <button {...p} disabled={loading} className="btn-gold w-full bg-[#D4AF37] text-[#08090C] py-4 rounded-full font-semibold hover:bg-[#E5C158] transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
    {loading && <Loader2 size={18} className="animate-spin" />}{children}
  </button>
);

const VerifyStep = ({ email, onDone }) => {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { onDone((await api.post("/auth/verify", { email, code })).data); }
    catch (err) { toast.error(errMsg(err)); }
    setLoading(false);
  };
  const resend = async () => {
    try { await api.post("/auth/resend", { email }); toast.success("Yeni kod gönderildi"); }
    catch (err) { toast.error(errMsg(err)); }
  };
  return (
    <form onSubmit={submit} className="space-y-8" data-testid="verify-form">
      <p className="text-slate-300 text-sm"><span className="text-white font-semibold">{email}</span> adresine 6 haneli bir kod gönderdik. Gelen kutunu (ve spam klasörünü) kontrol et.</p>
      <InputOTP maxLength={6} value={code} onChange={setCode} data-testid="otp-verify-input">
        <InputOTPGroup>
          {[0, 1, 2, 3, 4, 5].map((i) => <InputOTPSlot key={i} index={i} className="h-14 w-11 sm:w-12 text-xl font-mono text-white border-white/15" />)}
        </InputOTPGroup>
      </InputOTP>
      <GoldBtn loading={loading} type="submit" data-testid="otp-verify-submit-btn">Doğrula ve devam et</GoldBtn>
      <button type="button" onClick={resend} data-testid="otp-resend-btn" className="text-sm text-slate-400 hover:text-[#D4AF37] transition-colors">Kodu tekrar gönder</button>
    </form>
  );
};

export default function AuthPage({ mode }) {
  const { user, signIn } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [pending, setPending] = useState(null);
  const [loading, setLoading] = useState(false);
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/panel"} replace />;

  const done = (data) => {
    signIn(data);
    toast.success("Hoş geldin!");
    nav(data.user.role === "admin" ? "/admin" : "/panel");
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const body = mode === "register" ? form : { email: form.email, password: form.password };
      const { data } = await api.post(mode === "register" ? "/auth/register" : "/auth/login", body);
      data.token ? done(data) : setPending(data.email);
    } catch (err) { toast.error(errMsg(err)); }
    setLoading(false);
  };
  const reg = mode === "register";

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="relative hidden lg:block overflow-hidden">
        <motion.img initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
          src="/images/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#08090C]" />
        <p className="absolute bottom-12 left-12 font-display text-5xl font-extrabold text-white leading-[0.95]">Kapalı devre.<br /><span className="font-serif-i text-gold-grad">Seçilmiş topluluk.</span></p>
      </div>
      <div className="flex flex-col px-6 sm:px-12 py-8">
        <Logo />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="w-full max-w-md mx-auto my-auto py-12">
          <div className="relative h-40 overflow-hidden lg:hidden mb-8 rounded-[2px] border border-[#D4AF37]/20">
            <img src="/images/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <p className="font-mono text-xs tracking-[0.3em] text-[#D4AF37]">{pending ? "ADIM 2 / 3" : reg ? "ADIM 1 / 3" : "TEKRAR HOŞ GELDİN"}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight mt-3 mb-10">
            {pending ? "E-postanı doğrula" : reg ? "Üyeliğini başlat" : "Giriş yap"}
          </h1>
          {pending ? <VerifyStep email={pending} onDone={done} /> : (
            <form onSubmit={submit} className="space-y-7" data-testid={reg ? "register-form" : "login-form"}>
              {reg && <Field label="AD SOYAD" required value={form.name} onChange={set("name")} data-testid="register-name-input" placeholder="Adın ve soyadın" />}
              <Field label="E-POSTA" type="email" required value={form.email} onChange={set("email")} data-testid={reg ? "register-email-input" : "login-email-input"} placeholder="ornek@mail.com" />
              <Field label="ŞİFRE" type="password" required minLength={6} value={form.password} onChange={set("password")} data-testid={reg ? "register-password-input" : "login-password-input"} placeholder="En az 6 karakter" />
              <GoldBtn loading={loading} type="submit" data-testid={reg ? "register-submit-btn" : "login-submit-btn"}>{reg ? "Kayıt ol ve kod al" : "Giriş yap"}</GoldBtn>
              <p className="text-sm text-slate-400 text-center">
                {reg ? "Zaten hesabın var mı? " : "Hesabın yok mu? "}
                <Link to={reg ? "/giris" : "/kayit"} data-testid="auth-switch-link" className="text-[#D4AF37] hover:underline">{reg ? "Giriş yap" : "Üye ol"}</Link>
              </p>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
