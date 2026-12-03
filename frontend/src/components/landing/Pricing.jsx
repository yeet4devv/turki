import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { PLANS } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const fmt = (n) => n.toLocaleString("tr-TR");

export const Pricing = () => {
  const nav = useNavigate();
  const { user } = useAuth();
  const pick = (id) => {
    localStorage.setItem("turki_plan", id);
    nav(user ? "/panel" : "/kayit");
  };
  return (
    <section id="paketler" className="relative py-28 sm:py-40 border-t border-white/[0.06]" data-testid="pricing-section">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_0%,rgba(212,175,55,0.08),transparent_60%)]" />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9 }}>
          <p className="font-mono text-xs tracking-[0.3em] text-[#D4AF37]">PAKETLER</p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mt-4 tracking-tight leading-[0.95]">
            Sana uyan <span className="font-serif-i text-gold-grad">süreyi</span> seç.
          </h2>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-4 mt-14">
          {PLANS.map((p, i) => (
            <motion.div key={p.id} data-testid={`plan-card-${p.id}`}
              initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.9, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }} whileHover={{ y: -8 }}
              className={`relative flex flex-col rounded-[2px] p-8 sm:p-10 border ${p.highlight ? "border-[#D4AF37]/60 bg-gradient-to-b from-[#1A1710] to-[#0F1117] shadow-[0_30px_100px_-40px_rgba(212,175,55,0.5)]" : "border-white/[0.08] bg-[#0F1117]"}`}>
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl font-bold text-white">{p.title}</span>
                <span className={`font-mono text-[11px] tracking-[0.2em] px-3 py-1 rounded-full ${p.highlight ? "bg-[#D4AF37] text-[#08090C]" : "border border-white/15 text-slate-300"}`}>{p.tag.toUpperCase()}</span>
              </div>
              <div className="mt-10 flex items-baseline gap-2">
                <span className="font-display text-6xl sm:text-7xl font-extrabold text-white tracking-tight" data-testid={`plan-price-${p.id}`}>{fmt(p.price)}</span>
                <span className="font-mono text-xl text-[#D4AF37]">₺</span>
              </div>
              <p className="text-sm text-slate-400 mt-2">{p.period}</p>
              {p.saving && <p className="text-xs font-mono text-emerald-400 mt-2">{p.saving}</p>}
              <div className="gold-line my-8 opacity-50" />
              <ul className="space-y-4 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3 text-sm text-slate-300"><Check size={16} className="text-[#D4AF37] mt-0.5 shrink-0" />{f}</li>
                ))}
              </ul>
              <button onClick={() => pick(p.id)} data-testid={`plan-select-${p.id}-btn`}
                className={`btn-gold mt-10 w-full py-4 rounded-full font-semibold transition-colors ${p.highlight ? "bg-[#D4AF37] text-[#08090C] hover:bg-[#E5C158]" : "border border-white/15 text-white hover:border-[#D4AF37] hover:text-[#D4AF37]"}`}>
                {p.title} paketi seç
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
