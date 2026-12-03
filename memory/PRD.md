# TURKİ — Telegram Grup Üyelik Satış Sayfası

## Original problem statement
telegram grubum için üyelik satın alma landing page i yap. eposta ile kayıt olunsun sonra doğrulansın en son satın alma bölümünde ibanıma atılarak onay beklensin ben paranın geldiği epostayı karşılaştırıp bilgiler doğruysa onaylama yapınca grup linki paylaşılsın.

User answers: Resend e-posta; paketler Aylık 600 / Yıllık 2500 / Sınırsız 3500 TL; IBAN TR56 0006 2000 0370 0006 6195 84 (Yiğit Kurtay); link t.me/+R47rKWWRbx05NjNk; admin e-posta+şifre; koyu premium tasarım.

## Architecture
- FastAPI (server.py, emailer.py) + MongoDB; JWT Bearer token (localStorage), bcrypt
- Emergent-managed Resend: 6-digit verification code, approve/reject notification emails (link to /panel, not to Telegram)
- Telegram link only in backend env (TELEGRAM_LINK), returned only for approved payments
- React: Landing (/), /kayit, /giris, /panel (member), /admin; framer-motion + lenis

## Personas
- Üye adayı: kayıt, doğrulama, IBAN ödeme bildirimi, link alma
- Grup sahibi (admin): bildirimleri banka e-postasıyla karşılaştırıp onay/red

## Implemented (2026-12-02)
- Landing: masked kinetic hero + 3D tilt/parallax frame, marquee, bento steps, pricing, FAQ, footer, SVG logo/favicon
- Auth: register → emailed OTP (15 dk, 5 deneme, 45 sn resend limit) → verify; login with brute-force lockout; seeded admin
- Panel: plan choice, IBAN/alıcı/açıklama copy, sender name + note, pending/approved/rejected states, Telegram join button
- Admin: tabs (bekleyen/onaylı/reddedilen/tümü), approve, reject with reason, email notify

## Backlog
- P1: Admin's real email + password change; admin email notification on new payment
- P1: Membership expiry tracking (monthly/yearly) and renewal reminders
- P2: Dekont (receipt) upload, Telegram bot to auto-remove expired members
