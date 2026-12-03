import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const lines = [["Kapalı", "devre."], ["Seçilmiş", "bir"], ["topluluk."]];
const ease = [0.16, 1, 0.3, 1];

const MaskLine = ({ words, i }) => (
  <span className="block overflow-hidden pb-[0.08em]">
    <motion.span className="block" initial={{ y: "110%" }} animate={{ y: "0%" }}
      transition={{ duration: 1.1, ease, delay: 0.35 + i * 0.14 }}>
      {words.map((w, j) => (
        <span key={j} className={j === 1 && i === 0 ? "font-serif-i text-gold-grad pr-2" : ""}>{w}{" "}</span>
      ))}
    </motion.span>
  </span>
);

const TiltFrame = () => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 18 });
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <div style={{ perspective: 1200 }} onMouseMove={move} onMouseLeave={() => { mx.set(0); my.set(0); }} className="w-full">
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }}
        transition={{ duration: 1.4, ease, delay: 0.5 }}
        className="relative aspect-[4/5] w-full rounded-[2px] overflow-hidden border border-[#D4AF37]/25 shadow-[0_40px_120px_-30px_rgba(212,175,55,0.35)]">
        <img src="/images/hero.jpg" alt="Altın damarlı koyu doku" className="absolute inset-0 h-full w-full object-cover scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090C] via-[#08090C]/20 to-transparent" />
        <div style={{ transform: "translateZ(60px)" }} className="absolute left-5 right-5 bottom-5 sm:left-7 sm:bottom-7">
          <p className="font-mono text-[11px] tracking-[0.3em] text-[#D4AF37]">ÜYELİK · 3 ADIM</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-white mt-2 leading-tight">Kayıt ol. Doğrula.<br />Öde, onaylan.</p>
        </div>
        <div style={{ transform: "translateZ(40px)" }} className="absolute top-5 right-5 font-mono text-[11px] tracking-[0.25em] text-white/80 border border-white/20 px-3 py-1.5 rounded-full backdrop-blur-md bg-black/30">
          TELEGRAM · VIP
        </div>
      </motion.div>
    </div>
  );
};

export const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yImg = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const yTxt = useTransform(scrollYProgress, [0, 1], [0, -60]);
  return (
    <section ref={ref} className="relative min-h-screen pt-32 pb-20 overflow-hidden" data-testid="hero-section">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_70%_10%,rgba(212,175,55,0.12),transparent_55%)]" />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        <motion.div style={{ y: yTxt }} className="lg:col-span-7">
          <motion.p initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, duration: 0.8 }}
            className="font-mono text-xs tracking-[0.3em] text-[#D4AF37] flex items-center gap-3">
            <span className="h-px w-10 bg-[#D4AF37]" /> TURKİ · ÖZEL TELEGRAM GRUBU
          </motion.p>
          <h1 className="font-display font-extrabold text-white text-[13vw] sm:text-7xl lg:text-[6.6rem] leading-[0.92] tracking-[-0.03em] mt-8">
            {lines.map((w, i) => <MaskLine key={i} words={w} i={i} />)}
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }}
            className="text-base md:text-lg text-slate-300 max-w-xl mt-8 leading-relaxed">
            TURKİ'ye giriş davetle değil, onayla olur. E-postanla kayıt ol, hesabını doğrula, paketini seç ve IBAN'a
            ödemeni yap. Ödemen kontrol edilip onaylandığı an grup davet linkin panelinde açılır.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.15, duration: 0.8 }}
            className="flex flex-wrap items-center gap-4 mt-10">
            <Link to="/kayit" data-testid="hero-join-cta"
              className="btn-gold group inline-flex items-center gap-3 bg-[#D4AF37] text-[#08090C] pl-7 pr-2 py-2 rounded-full font-semibold hover:bg-[#E5C158] transition-colors">
              Üyeliğini Başlat
              <span className="h-10 w-10 rounded-full bg-[#08090C] text-[#D4AF37] grid place-items-center transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight size={18} />
              </span>
            </Link>
            <a href="#paketler" data-testid="hero-plans-link" onClick={(e) => { e.preventDefault(); window.__lenis?.scrollTo("#paketler", { offset: -80 }); }}
              className="text-slate-200 underline underline-offset-8 decoration-[#D4AF37]/50 hover:decoration-[#D4AF37] transition-colors">
              Paketleri incele
            </a>
          </motion.div>
        </motion.div>
        <motion.div style={{ y: yImg }} className="lg:col-span-5 max-w-md mx-auto w-full">
          <TiltFrame />
        </motion.div>
      </div>
    </section>
  );
};
