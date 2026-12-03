import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Copy, Send, Loader2, XCircle, CheckCircle2 } from "lucide-react";
import { Shell } from "@/components/Shell";
import { api, errMsg, GROUP, PLANS } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmt } from "@/components/landing/Pricing";

const copy = (text, label) => {
  navigator.clipboard?.writeText(text.replace(/\s/g, label === "IBAN" ? "" : " ")).then(
    () => toast.success(`${label} kopyalandı`), () => toast.error("Kopyalanamadı"));
};

const CopyRow = ({ label, value, testid }) => (
  <div className="flex items-center justify-between gap-4 border-b border-white/10 py-5">
    <div className="min-w-0">
      <p className="font-mono text-[11px] tracking-[0.25em] text-slate-400">{label}</p>
      <p className="font-mono text-base sm:text-lg text-white mt-1 break-all" data-testid={`${testid}-value`}>{value}</p>
    </div>
    <button onClick={() => copy(value, label)} data-testid={testid} aria-label={`${label} kopyala`}
      className="shrink-0 h-11 w-11 rounded-full border border-[#D4AF37]/40 text-[#D4AF37] grid place-items-center hover:bg-[#D4AF37] hover:text-[#08090C] transition-colors">
      <Copy size={16} />
    </button>
  </div>
);

const PayForm = ({ onSent, rejected }) => {
  const { user } = useAuth();
  const [plan, setPlan] = useState(localStorage.getItem("turki_plan") || "yearly");
  const [sender, setSender] = useState(user?.name ?? "");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const sel = PLANS.find((p) => p.id === plan) ?? PLANS[1];
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try { onSent((await api.post("/payments", { plan, sender_name: sender, note })).data); toast.success("Bildirimin alındı"); }
    catch (err) { toast.error(errMsg(err)); }
    setLoading(false);
  };
  return (
    <div className="grid lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 space-y-6">
        {rejected && (
          <div className="flex gap-3 border border-red-500/30 bg-red-500/5 p-5 rounded-[2px]" data-testid="payment-rejected-alert">
            <XCircle className="text-red-400 shrink-0" size={20} />
            <p className="text-sm text-red-200">Önceki bildirimin onaylanmadı: {rejected.reason || "Bilgiler eşleşmedi"}. Bilgileri kontrol edip tekrar bildirebilirsin.</p>
          </div>
        )}
        <p className="font-mono text-xs tracking-[0.25em] text-slate-400">1 · PAKETİNİ SEÇ</p>
        <div className="grid sm:grid-cols-3 gap-3">
          {PLANS.map((p) => (
            <button key={p.id} type="button" onClick={() => setPlan(p.id)} data-testid={`panel-plan-${p.id}`}
              className={`text-left p-5 rounded-[2px] border transition-colors ${plan === p.id ? "border-[#D4AF37] bg-[#D4AF37]/[0.08]" : "border-white/10 bg-[#0F1117] hover:border-white/25"}`}>
              <p className="font-display text-lg font-bold text-white">{p.title}</p>
              <p className="font-display text-3xl font-extrabold text-white mt-3">{fmt(p.price)}<span className="text-[#D4AF37] text-base ml-1">₺</span></p>
              <p className="text-xs text-slate-400 mt-1">{p.period}</p>
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="bg-[#0F1117] border border-white/10 rounded-[2px] p-6 sm:p-8 space-y-6" data-testid="payment-form">
          <p className="font-mono text-xs tracking-[0.25em] text-slate-400">3 · ÖDEMENİ BİLDİR</p>
          <label className="block">
            <span className="text-sm text-slate-300">Gönderen ad soyad (banka hesabındaki isim)</span>
            <input required minLength={3} value={sender} onChange={(e) => setSender(e.target.value)} data-testid="payment-sender-name-input"
              className="mt-2 w-full bg-transparent border-b border-white/15 focus:border-[#D4AF37] outline-none py-3 text-white" />
          </label>
          <label className="block">
            <span className="text-sm text-slate-300">Not (opsiyonel: banka adı, saat, dekont no)</span>
            <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} data-testid="payment-notes-input"
              className="mt-2 w-full bg-transparent border-b border-white/15 focus:border-[#D4AF37] outline-none py-3 text-white" />
          </label>
          <button disabled={loading} data-testid="payment-submit-btn"
            className="btn-gold w-full bg-[#D4AF37] text-[#08090C] py-4 rounded-full font-semibold hover:bg-[#E5C158] transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />} {fmt(sel.price)} ₺ gönderdim, onaya sun
          </button>
        </form>
      </div>
      <div className="lg:col-span-2">
        <div className="lg:sticky lg:top-28 border border-[#D4AF37]/30 bg-gradient-to-b from-[#16140E] to-[#0F1117] rounded-[2px] p-6 sm:p-8" data-testid="iban-card">
          <p className="font-mono text-xs tracking-[0.25em] text-[#D4AF37]">2 · IBAN'A GÖNDER</p>
          <p className="font-display text-5xl font-extrabold text-white mt-6" data-testid="payment-amount">{fmt(sel.price)}<span className="text-[#D4AF37] text-2xl ml-1">₺</span></p>
          <p className="text-sm text-slate-400">{sel.title} paket · {sel.period}</p>
          <div className="mt-6">
            <CopyRow label="IBAN" value={GROUP.iban} testid="iban-copy-btn" />
            <CopyRow label="ALICI" value={GROUP.recipient} testid="recipient-copy-btn" />
            <CopyRow label="AÇIKLAMA" value={user?.email ?? ""} testid="desc-copy-btn" />
          </div>
          <p className="text-xs text-slate-400 mt-5 leading-relaxed">Açıklamaya e-posta adresini yazman eşleştirmeyi kolaylaştırır. Ödemen kontrol edilip onaylandığında grup linkin burada açılır.</p>
        </div>
      </div>
    </div>
  );
};

const Pending = ({ p }) => (
  <div className="relative overflow-hidden border border-amber-400/30 bg-[#0F1117] rounded-[2px] p-8 sm:p-14 flex flex-col sm:flex-row gap-10 items-start sm:items-center" data-testid="payment-pending">
    <div className="relative h-24 w-24 shrink-0 grid place-items-center">
      <span className="radar-ring absolute inset-0 rounded-full border border-amber-400/60" />
      <span className="radar-ring absolute inset-0 rounded-full border border-amber-400/60" style={{ animationDelay: "1.1s" }} />
      <span className="h-5 w-5 rounded-full bg-amber-400" />
    </div>
    <div>
      <span className="font-mono text-xs tracking-[0.25em] text-amber-300 border border-amber-400/40 px-3 py-1 rounded-full" data-testid="payment-status-badge">BEKLEMEDE · İNCELENİYOR</span>
      <p className="font-display text-3xl font-bold text-white mt-5">Ödemen kontrol ediliyor</p>
      <p className="text-slate-300 mt-3 max-w-lg">{p.plan_label} paket · {fmt(p.amount)} ₺ · Gönderen: <b className="text-white">{p.sender_name}</b>. Banka kaydıyla eşleştiğinde onaylanacak ve sana e-posta gelecek. Bu sayfayı yenileyerek durumu takip edebilirsin.</p>
    </div>
  </div>
);

const Approved = ({ p }) => (
  <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}
    className="border border-emerald-400/30 bg-gradient-to-br from-[#0E1A16] to-[#0F1117] rounded-[2px] p-8 sm:p-14" data-testid="payment-approved">
    <span className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.25em] text-emerald-300 border border-emerald-400/40 px-3 py-1 rounded-full" data-testid="payment-status-badge">
      <CheckCircle2 size={14} /> ONAYLANDI
    </span>
    <p className="font-display text-4xl sm:text-5xl font-extrabold text-white mt-6">Aramıza <span className="font-serif-i text-gold-grad">hoş geldin.</span></p>
    <p className="text-slate-300 mt-4">{p.plan_label} üyeliğin aktif. Aşağıdaki davet linkiyle TURKİ Telegram grubuna katıl. Linki kimseyle paylaşma.</p>
    <div className="flex flex-col sm:flex-row gap-3 mt-10">
      <a href={p.telegram_link} target="_blank" rel="noopener noreferrer" data-testid="telegram-join-group-btn"
        className="btn-gold inline-flex items-center justify-center gap-2 bg-[#229ED9] text-white px-8 py-4 rounded-full font-semibold hover:bg-[#1b8cc2] transition-colors">
        <Send size={18} /> Telegram grubuna katıl
      </a>
      <button onClick={() => copy(p.telegram_link, "Link")} data-testid="telegram-link-copy-btn"
        className="inline-flex items-center justify-center gap-2 border border-white/15 text-white px-6 py-4 rounded-full hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors">
        <Copy size={16} /> Linki kopyala
      </button>
    </div>
    <p className="font-mono text-sm text-slate-400 mt-5 break-all" data-testid="telegram-link-text">{p.telegram_link}</p>
  </motion.div>
);

export default function Panel() {
  const [payment, setPayment] = useState(undefined);
  useEffect(() => {
    api.get("/payments/me").then((r) => setPayment(r.data?.payment ?? null)).catch(() => setPayment(null));
  }, []);
  const status = payment?.status;
  return (
    <Shell testid="member-panel" eyebrow="ÜYE PANELİ" title={status === "approved" ? "Üyeliğin aktif" : status === "pending" ? "Onay bekleniyor" : "Üyeliğini tamamla"}>
      {payment === undefined ? <Loader2 className="animate-spin text-[#D4AF37]" /> :
        status === "approved" ? <Approved p={payment} /> :
        status === "pending" ? <Pending p={payment} /> :
        <PayForm onSent={setPayment} rejected={status === "rejected" ? payment : null} />}
    </Shell>
  );
}
