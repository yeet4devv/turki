import { Link } from "react-router-dom";

export const LogoMark = ({ className = "h-8 w-8" }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F3DC8A" />
        <stop offset="1" stopColor="#B8912A" />
      </linearGradient>
    </defs>
    <rect x="1" y="1" width="62" height="62" rx="14" fill="none" stroke="url(#lg)" strokeOpacity=".35" />
    <path d="M14 16h36v7H35.5v27h-7V23H14z" fill="url(#lg)" />
    <path d="M44.5 33a10 10 0 1 1-6-13.2 8 8 0 1 0 6 13.2z" fill="url(#lg)" opacity=".9" />
  </svg>
);

export const Logo = () => (
  <Link to="/" data-testid="navbar-logo" className="flex items-center gap-3 group">
    <LogoMark className="h-9 w-9 transition-transform duration-500 group-hover:rotate-[8deg]" />
    <span className="font-display font-extrabold tracking-[0.28em] text-lg text-white">TURKİ</span>
  </Link>
);
