import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, X, Loader2 } from "lucide-react";
import { Shell } from "@/components/Shell";
import { api, errMsg } from "@/lib/api";
import { fmt } from "@/components/landing/Pricing";

const TABS = [["pending", "Bekleyen"], ["approved", "Onaylı"], ["rejected", "Reddedilen"], ["", "Tümü"]];
const BADGE = { pending: "text-amber-300 border-amber-400/40", approved: "text-emerald-300 border-emerald-400/40", rejected: "text-red-300 border-red-400/40" };
const LABEL = { pending: "BEKLEMEDE", approved: "ONAYLI", rejected: "REDDEDİLDİ" };

const Row = ({ p, onDone }) => {
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("Ödeme bilgileri eşleşmedi");
  const act = async (kind) => {
    setBusy(true);
    try {
      const { data } = await api.post(`/admin/payments/${p.id}/${kind}`, kind === "reject" ? { reason } : {});
      toast.success(kind === "approve" ? "Onaylandı, link üyeye açıldı" : "Reddedildi");
      if (!data?.emailed) toast.warning("Bilgilendirme e-postası gönderilemedi");
      onDone();
    } catch (e) { toast.error(errMsg(e)); }
    setBusy(false);
  };
  return (
    <div className="border border-white/10 bg-[#0F1117] rounded-[2px] p-5 sm:p-6" data-testid="admin-payment-row">
      <div className="flex flex-col lg:flex-row lg:items-center gap-5 justify-between">
        <div className="grid sm:grid-cols-4 gap-4 flex-1">
          <div><p className="font-mono text-[11px] tracking-[0.2em] text-slate-400">GÖNDEREN</p><p className="text-white font-semibold mt-1" data-testid="admin-row-sender">{p.sender_name}</p></div>
          <div><p className="font-mono text-[11px] tracking-[0.2em] text-slate-400">TUTAR</p><p className="text-[#D4AF37] font-display text-xl font-bold mt-1">{fmt(p.amount)} ₺ <span className="text-slate-400 text-sm font-normal">{p.plan_label}</span></p></div>
          <div className="min-w-0"><p className="font-mono text-[11px] tracking-[0.2em] text-slate-400">ÜYE</p><p className="text-slate-200 text-sm mt-1 break-all">{p.user_name}<br />{p.user_email}</p></div>
          <div><p className="font-mono text-[11px] tracking-[0.2em] text-slate-400">TARİH</p><p className="text-slate-200 text-sm mt-1">{new Date(p.created_at).toLocaleString("tr-TR")}</p></div>
        </div>
        {p.status === "pending" ? (
          <div className="flex gap-2 shrink-0">
            <button disabled={busy} onClick={() => act("approve")} data-testid="admin-approve-btn"
              className="inline-flex items-center gap-2 bg-emerald-500 text-[#08090C] px-5 py-2.5 rounded-full font-semibold hover:bg-emerald-400 transition-colors disabled:opacity-60">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Onayla
            </button>
            <button disabled={busy} onClick={() => setRejecting(!rejecting)} data-testid="admin-reject-btn"
              className="inline-flex items-center gap-2 border border-red-400/40 text-red-300 px-5 py-2.5 rounded-full hover:bg-red-500/10 transition-colors">
              <X size={16} /> Reddet
            </button>
          </div>
        ) : <span className={`font-mono text-xs tracking-[0.2em] border px-3 py-1 rounded-full self-start ${BADGE[p.status]}`}>{LABEL[p.status]}</span>}
      </div>
      {p.note && <p className="text-sm text-slate-400 mt-4">Not: {p.note}</p>}
      {p.reason && <p className="text-sm text-red-300 mt-2">Red nedeni: {p.reason}</p>}
      {rejecting && (
        <div className="flex flex-col sm:flex-row gap-3 mt-5">
          <input value={reason} onChange={(e) => setReason(e.target.value)} data-testid="admin-reject-reason-input"
            className="flex-1 bg-transparent border-b border-white/15 focus:border-red-400 outline-none py-2 text-white text-sm" />
          <button disabled={busy} onClick={() => act("reject")} data-testid="admin-reject-confirm-btn" className="bg-red-500 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-red-400 transition-colors">Reddi onayla</button>
        </div>
      )}
    </div>
  );
};

export default function Admin() {
  const [tab, setTab] = useState("pending");
  const [items, setItems] = useState(null);
  const load = useCallback(() => {
    api.get("/admin/payments", { params: tab ? { status: tab } : {} })
      .then((r) => setItems(Array.isArray(r.data) ? r.data : [])).catch((e) => { toast.error(errMsg(e)); setItems([]); });
  }, [tab]);
  useEffect(() => { load(); }, [load]);
  return (
    <Shell testid="admin-panel" eyebrow="YÖNETİCİ KONSOLU" title="Ödeme bildirimleri">
      <p className="text-slate-400 text-sm max-w-2xl -mt-6 mb-8">Bankadan gelen ödeme e-postasındaki gönderen adı ve tutarı buradaki bilgilerle karşılaştır. Eşleşiyorsa onayla; üyeye grup linki anında açılır ve e-posta ile haber verilir.</p>
      <div className="flex flex-wrap gap-2 mb-8">
        {TABS.map(([v, l]) => (
          <button key={l} onClick={() => setTab(v)} data-testid={`admin-tab-${v || "all"}`}
            className={`px-5 py-2 rounded-full text-sm transition-colors ${tab === v ? "bg-[#D4AF37] text-[#08090C] font-semibold" : "border border-white/15 text-slate-300 hover:border-[#D4AF37]"}`}>{l}</button>
        ))}
      </div>
      {items === null ? <Loader2 className="animate-spin text-[#D4AF37]" /> : items.length === 0 ?
        <p className="text-slate-400 border border-dashed border-white/10 p-10 text-center rounded-[2px]" data-testid="admin-empty">Bu sekmede kayıt yok.</p> :
        <div className="space-y-3">{items.map((p) => <Row key={p.id} p={p} onDone={load} />)}</div>}
    </Shell>
  );
}
