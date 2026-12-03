import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { LogoMark } from "@/components/Logo";

const faqs = [
  ["Ödemeyi nasıl yapacağım?", "Kayıt olup e-postanı doğruladıktan sonra üye panelinde IBAN ve alıcı adı görünür. Seçtiğin paketin tutarını bu IBAN'a gönderip panelden \"Ödemeyi Bildir\" butonuna basman yeterli."],
  ["Açıklama kısmına ne yazmalıyım?", "Havale/EFT açıklamasına kayıt olduğun e-posta adresini yazman, ödemenin hızlı eşleştirilmesini sağlar."],
  ["Grup linkini ne zaman alırım?", "Ödemen hesaba ulaşıp gönderen adı ve tutar kontrol edildikten sonra onaylanır. Onay anında davet linki panelinde açılır ve sana e-posta ile haber verilir."],
  ["Bilgiler eşleşmezse ne olur?", "Bildirimin reddedilir ve nedeni panelinde görünür. Bilgilerini düzeltip yeniden bildirim yapabilirsin."],
];

export const Faq = () => (
  <section id="sss" className="max-w-4xl mx-auto px-5 sm:px-8 py-28 sm:py-36" data-testid="faq-section">
    <motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9 }}
      className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
      Sıkça <span className="font-serif-i text-gold-grad">sorulanlar</span>
    </motion.h2>
    <Accordion type="single" collapsible className="mt-12">
      {faqs.map(([q, a], i) => (
        <AccordionItem key={i} value={`f${i}`} className="border-white/10">
          <AccordionTrigger data-testid={`faq-trigger-${i}`} className="text-left font-display text-lg sm:text-xl text-white hover:text-[#D4AF37] hover:no-underline py-6">{q}</AccordionTrigger>
          <AccordionContent className="text-slate-400 text-sm sm:text-base leading-relaxed">{a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  </section>
);

export const Footer = () => (
  <footer className="relative border-t border-white/[0.06] overflow-hidden" data-testid="footer">
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-24 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
        <div>
          <p className="font-display text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[0.95]">Kapı açık.<br /><span className="font-serif-i text-gold-grad">Sadece onaylılar için.</span></p>
          <Link to="/kayit" data-testid="footer-join-cta" className="btn-gold inline-block mt-8 bg-[#D4AF37] text-[#08090C] px-8 py-4 rounded-full font-semibold hover:bg-[#E5C158] transition-colors">Hemen Üye Ol</Link>
        </div>
        <LogoMark className="h-24 w-24 opacity-80" />
      </div>
      <div className="mt-20 font-display font-black text-[22vw] leading-none text-white/[0.04] tracking-tighter select-none text-center">TURKİ</div>
      <div className="flex flex-col sm:flex-row justify-between gap-3 text-xs text-slate-400 font-mono mt-4">
        <span>© {new Date().getFullYear()} TURKİ. Tüm hakları saklıdır.</span>
        <span>Telegram topluluk üyeliği</span>
      </div>
    </div>
  </footer>
);
