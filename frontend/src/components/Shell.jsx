import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth";

export const Shell = ({ title, eyebrow, children, testid }) => {
  const { user, signOut } = useAuth();
  return (
    <div className="min-h-screen" data-testid={testid}>
      <header className="border-b border-white/[0.06] bg-[#08090C]/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
          <Logo />
          {user && (
            <div className="flex items-center gap-4 text-sm">
              {user.role === "admin" && <Link to="/admin" data-testid="admin-nav-link" className="text-[#D4AF37] hidden sm:inline">Yönetici</Link>}
              <span className="text-slate-400 hidden sm:inline" data-testid="shell-user-email">{user.email}</span>
              <button onClick={signOut} data-testid="logout-btn" className="text-slate-200 border border-white/15 rounded-full px-4 py-2 hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors">Çıkış</button>
            </div>
          )}
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <p className="font-mono text-xs tracking-[0.3em] text-[#D4AF37]">{eyebrow}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight mt-3">{title}</h1>
        <div className="mt-12">{children}</div>
      </main>
    </div>
  );
};
