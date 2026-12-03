import axios from "axios";

const BASE = process.env.REACT_APP_BACKEND_URL;
export const api = axios.create({ baseURL: `${BASE || ""}/api` });

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem("turki_token");
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

export function errMsg(e) {
  const d = e?.response?.data?.detail;
  if (!d) return "Bir şeyler ters gitti. Tekrar dene.";
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return "Lütfen bilgileri kontrol et (geçerli e-posta, en az 6 karakter şifre).";
  return String(d?.msg ?? d);
}

export const GROUP = {
  name: "TURKİ",
  iban: "TR56 0006 2000 0370 0006 6195 84",
  recipient: "Yiğit Kurtay",
};

export const PLANS = [
  { id: "monthly", title: "Aylık", price: 600, period: "30 gün erişim", tag: "Başlangıç",
    features: ["TURKİ Telegram grubuna erişim", "30 gün boyunca geçerli", "E-posta doğrulamalı hesap"] },
  { id: "yearly", title: "Yıllık", price: 2500, period: "365 gün erişim", tag: "En avantajlı", highlight: true,
    saving: "Aylığa göre %65 daha az",
    features: ["TURKİ Telegram grubuna erişim", "365 gün boyunca geçerli", "12 aylık ödemeye göre büyük tasarruf"] },
  { id: "lifetime", title: "Sınırsız", price: 3500, period: "Tek ödeme, süresiz", tag: "Kalıcı",
    features: ["TURKİ Telegram grubuna erişim", "Süre sınırı yok", "Bir kez öde, yenileme derdi yok"] },
];
