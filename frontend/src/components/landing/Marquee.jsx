const items = ["TURKİ", "Kapalı Devre", "Onaylı Üyelik", "IBAN ile Şeffaf Ödeme", "E-posta Doğrulama", "Telegram"];

export const Marquee = () => (
  <div className="relative border-y border-[#D4AF37]/15 py-7 overflow-hidden bg-[#0B0C10]" data-testid="editorial-marquee">
    <div className="flex w-max animate-marquee">
      {[0, 1].map((k) => (
        <div key={k} className="flex items-center shrink-0" aria-hidden={k === 1}>
          {items.map((t, i) => (
            <span key={i} className="flex items-center">
              <span className={`px-8 text-3xl sm:text-5xl whitespace-nowrap ${i % 2 ? "font-serif-i text-[#D4AF37]" : "font-display font-extrabold text-white/90 uppercase tracking-tight"}`}>{t}</span>
              <span className="text-[#D4AF37] text-xl">✦</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);
