import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth";

const links = [["#nasil", "Nasıl İşler"], ["#paketler", "Paketler"], ["#sss", "SSS"]];

export const Nav = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    window.__lenis ? window.__lenis.scrollTo(href, { offset: -80 }) : document.querySelector(href)?.scrollIntoView();
  };
  return (
    <motion.header initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }}
      className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl bg-[#08090C]/70 border-b border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
        <Logo />
        <nav className="hidden md:flex items-center gap-10">
          {links.map(([h, l]) => (
            <a key={h} href={h} onClick={(e) => go(e, h)} data-testid={`nav-link-${h.slice(1)}`}
              className="text-sm text-slate-300 hover:text-[#D4AF37] transition-colors">{l}</a>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <Link to={user.role === "admin" ? "/admin" : "/panel"} data-testid="nav-panel-btn"
              className="btn-gold bg-[#D4AF37] text-[#08090C] px-5 py-2.5 text-sm font-semibold rounded-full hover:bg-[#E5C158] transition-colors">
              {user.role === "admin" ? "Yönetici Paneli" : "Üye Paneli"}
            </Link>
          ) : (
            <>
              <Link to="/giris" data-testid="nav-login-btn" className="text-sm text-slate-200 px-4 py-2.5 hover:text-[#D4AF37] transition-colors">Giriş</Link>
              <Link to="/kayit" data-testid="nav-register-btn"
                className="btn-gold bg-[#D4AF37] text-[#08090C] px-5 py-2.5 text-sm font-semibold rounded-full hover:bg-[#E5C158] transition-colors">Üye Ol</Link>
            </>
          )}
        </div>
        <button className="md:hidden text-white p-2" onClick={() => setOpen(!open)} data-testid="mobile-menu-btn" aria-label="Menü">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#08090C] px-5 py-6 flex flex-col gap-5" data-testid="mobile-menu">
          {links.map(([h, l]) => <a key={h} href={h} onClick={(e) => go(e, h)} className="text-slate-200">{l}</a>)}
          <Link to={user ? (user.role === "admin" ? "/admin" : "/panel") : "/kayit"} data-testid="mobile-cta"
            className="bg-[#D4AF37] text-[#08090C] text-center py-3 rounded-full font-semibold">{user ? "Panele Git" : "Üye Ol"}</Link>
          {!user && <Link to="/giris" className="text-center text-slate-300">Giriş Yap</Link>}
        </div>
      )}
    </motion.header>
  );
};
