import { motion } from "framer-motion";
import { Lock, MailCheck, Landmark, ShieldCheck } from "lucide-react";

const reveal = { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.15 }, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } };

const Cell = ({ className, delay = 0, children, testid }) => (
  <motion.div {...reveal} transition={{ ...reveal.transition, delay }} data-testid={testid}
    className={`group relative overflow-hidden rounded-[2px] border border-white/[0.08] bg-[#0F1117] p-7 sm:p-9 hover:border-[#D4AF37]/30 transition-colors duration-500 ${className}`}>
    {children}
  </motion.div>
);

const Icon = ({ I }) => (
  <span className="h-12 w-12 rounded-full border border-[#D4AF37]/30 grid place-items-center text-[#D4AF37] transition-transform duration-500 group-hover:-rotate-12">
    <I size={20} />
  </span>
);

const steps = [
  ["01", "Kayıt ol", "Ad, e-posta ve şifrenle hesabını oluştur."],
  ["02", "E-postanı doğrula", "Gelen 6 haneli kodu girerek hesabını aktifleştir."],
  ["03", "IBAN'a öde", "Paketini seç, tutarı IBAN'a gönder ve ödemeyi bildir."],
  ["04", "Linkini al", "Ödemen onaylanınca davet linki panelinde açılır."],
];

export const Bento = () => (
  <section id="nasil" className="max-w-7xl mx-auto px-5 sm:px-8 py-28 sm:py-40" data-testid="how-section">
    <motion.div {...reveal} className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
      <div>
        <p className="font-mono text-xs tracking-[0.3em] text-[#D4AF37]">NASIL İŞLER</p>
        <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mt-4 tracking-tight leading-[0.95]">
          Dört adım, <span className="font-serif-i text-gold-grad">tek kapı.</span>
        </h2>
      </div>
      <p className="text-slate-400 max-w-sm text-sm sm:text-base">Her üyelik tek tek kontrol edilir. Bu yüzden grupta sadece onaylı üyeler bulunur.</p>
    </motion.div>

    <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
      <Cell className="md:col-span-4 md:row-span-2 min-h-[340px] flex flex-col justify-between" testid="bento-steps">
        <img src="/images/geo.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 transition-transform duration-[1.6s] group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F1117] via-[#0F1117]/80 to-transparent" />
        <p className="relative font-mono text-xs tracking-[0.3em] text-[#D4AF37]">ÜYELİK AKIŞI</p>
        <ol className="relative grid sm:grid-cols-2 gap-x-10 gap-y-8 mt-10">
          {steps.map(([n, t, d]) => (
            <li key={n} className="border-t border-white/10 pt-5">
              <span className="font-mono text-sm text-[#D4AF37]">{n}</span>
              <p className="font-display text-2xl font-bold text-white mt-2">{t}</p>
              <p className="text-sm text-slate-400 mt-2">{d}</p>
            </li>
          ))}
        </ol>
      </Cell>
      <Cell className="md:col-span-2" delay={0.1} testid="bento-closed">
        <Icon I={Lock} />
        <p className="font-display text-2xl font-bold text-white mt-6">Kapalı grup</p>
        <p className="text-sm text-slate-400 mt-2">Davet linki herkese açık değil; sadece onaylı üyelere gösterilir.</p>
      </Cell>
      <Cell className="md:col-span-2" delay={0.2} testid="bento-verify">
        <Icon I={MailCheck} />
        <p className="font-display text-2xl font-bold text-white mt-6">Doğrulanmış hesap</p>
        <p className="text-sm text-slate-400 mt-2">E-posta kodu girilmeden ödeme adımı açılmaz.</p>
      </Cell>
      <Cell className="md:col-span-3" delay={0.1} testid="bento-iban">
        <Icon I={Landmark} />
        <p className="font-display text-2xl font-bold text-white mt-6">IBAN ile şeffaf ödeme</p>
        <p className="text-sm text-slate-400 mt-2">Aracı yok, kart bilgisi yok. Tutarı doğrudan hesaba gönderirsin.</p>
      </Cell>
      <Cell className="md:col-span-3" delay={0.2} testid="bento-approve">
        <Icon I={ShieldCheck} />
        <p className="font-display text-2xl font-bold text-white mt-6">Elle kontrol, elle onay</p>
        <p className="text-sm text-slate-400 mt-2">Gönderen adı ve tutar banka kaydıyla karşılaştırılır, eşleşirse onaylanır.</p>
      </Cell>
    </div>
  </section>
);
