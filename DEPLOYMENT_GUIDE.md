# 🚀 TURKİ - Ücretsiz Production Deployment Rehberi

Bu rehber, projeyi **tamamen ücretsiz** servislerle production'a almanızı sağlar.

---

## 📋 Kullanılacak Ücretsiz Servisler

| Servis | Kullanım | Free Tier Limit |
|--------|----------|-----------------|
| **MongoDB Atlas** | Veritabanı | 512 MB (M0 Cluster) |
| **Render** | Backend API | 750 saat/ay, 512 MB RAM |
| **Vercel** | Frontend | 100 GB bandwidth/ay |
| **Resend** | E-posta | 3.000 e-posta/ay |
| **Cloudflare** | DNS/CDN | Sınırsız |

---

## 🗄️ 1. MongoDB Atlas Kurulumu (5 dk)

1. **Hesap oluştur**: https://cloud.mongodb.com
2. **Cluster oluştur**:
   - Provider: AWS / Google Cloud / Azure
   - Region: En yakın bölge (örn. `eu-central-1` Frankfurt)
   - Tier: **M0 Sandbox (Free)**
   - Name: `turki-cluster`
3. **Database Access**:
   - Add New Database User
   - Username: `turki-user`
   - Password: **Güçlü şifre kaydet!**
   - Built-in Role: `Atlas admin`
4. **Network Access**:
   - Add IP Address → `0.0.0.0/0` (Allow from anywhere - Render için gerekli)
5. **Connect** → Drivers → Connection String:
   ```
   mongodb+srv://turki-user:<password>@turki-cluster.xxxxx.mongodb.net/turki?retryWrites=true&w=majority
   ```
   `<password>` kısmını gerçek şifreyle değiştirin.

---

## 📧 2. Resend E-posta Servisi (3 dk)

1. **Hesap oluştur**: https://resend.com
2. **API Key oluştur**: https://resend.com/api-keys
   - Name: `turki-production`
   - Key: `re_xxxxxxxxxxxxxxxx` (kaydedin)
3. **Domain doğrulama** (önerilen):
   - Domains → Add Domain
   - Domain: `yourdomain.com`
   - DNS kayıtlarını ekleyin (Resend gösterir)
   - Doğrulandıktan sonra: `onay@yourdomain.com` kullanabilirsiniz
4. **Test e-postası gönderin** (opsiyonel)

> **Not**: Domain doğrulamadan da `onboarding@resend.dev` adresinden test e-postası gönderebilirsiniz (günlük 100 limit).

---

## 🖥️ 3. Backend - Render.com Deployment (10 dk)

### Otomatik (GitHub + Render.yaml) - ÖNERİLEN

1. **GitHub'a push yapın**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/kullanici/turki.git
   git push -u origin main
   ```

2. **Render'da Blueprint oluştur**:
   - https://dashboard.render.com → New → Blueprint
   - GitHub repo seçin
   - `render.yaml` otomatik algılanacak
   - Apply

### Manuel Kurulum

1. **New Web Service**:
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn server:app --host 0.0.0.0 --port $PORT --workers 2`
   - Plan: **Free**

2. **Environment Variables** (Settings → Environment):
   ```
   MONGO_URL=mongodb+srv://turki-user:PASSWORD@turki-cluster.xxxxx.mongodb.net/turki?retryWrites=true&w=majority
   DB_NAME=turki
   JWT_SECRET=NbHCctvaTCsj6AjqEI5XtTlNmYttVFYK2iWrIWGQcxY
   APP_URL=https://turki.vercel.app
   TELEGRAM_LINK=https://t.me/turki_group
   ADMIN_EMAIL=admin@yourdomain.com
   ADMIN_PASSWORD=SuperSecurePassword123!
   RESEND_API_KEY=re_xxxxxxxxxxxxxxxx
   RESEND_FROM_EMAIL=onay@yourdomain.com
   EMAIL_FROM_NAME=TURKİ
   EMAIL_REPLY_TO=support@yourdomain.com
   USE_MONGO_MOCK=false
   ```

3. **Deploy** → URL alın: `https://turki-api.onrender.com`

---

## 🌐 4. Frontend - Vercel Deployment (5 dk)

### Otomatik (GitHub + Vercel) - ÖNERİLEN

1. **Vercel'e giriş**: https://vercel.com
2. **Add New Project** → Import Git Repository
3. **Framework Preset**: Create React App
4. **Root Directory**: `frontend`
5. **Environment Variables**:
   ```
   REACT_APP_BACKEND_URL=https://turki-api.onrender.com
   ```
6. **Deploy** → URL alın: `https://turki.vercel.app`

### Render Backend URL'ini Güncelleyin

Backend `APP_URL` environment variable'ını Vercel URL'inizle güncelleyin:
```
APP_URL=https://turki.vercel.app
```

---

## 🔗 5. Custom Domain (Opsiyonel - Cloudflare)

1. **Cloudflare'a domain ekleyin**
2. **DNS kayıtları**:
   - `turki` → CNAME → `turki.vercel.app` (Proxied)
   - `api` → CNAME → `turki-api.onrender.com` (Proxied)
3. **SSL/TLS**: Full (Strict)
4. **Environment variables**'ları güncelleyin:
   ```
   APP_URL=https://turki.yourdomain.com
   REACT_APP_BACKEND_URL=https://api.yourdomain.com
   ```

---

## ✅ 6. Deployment Sonrası Test Checklist

- [ ] **Frontend açılıyor**: https://turki.vercel.app
- [ ] **API docs çalışıyor**: https://turki-api.onrender.com/docs
- [ ] **Kayıt ol → Kod konsolda/loglarda görünüyor**
- [ ] **E-posta geliyor** (Resend dashboard kontrol edin)
- [ ] **Doğrulama → Token alınıyor**
- [ ] **Panel → Ödeme bildirimi oluşturuluyor**
- [ ] **Admin → Giriş yapılıyor** (admin@yourdomain.com)
- [ ] **Admin → Ödeme onaylanıyor**
- [ ] **Kullanıcı → Telegram linki görünüyor**
- [ ] **CORS hatası yok** (F12 Console temiz)

---

## 🔧 7. Render.yaml (Otomatik Deploy İçin)

`render.yaml` dosyasını repo root'unda oluşturun:

```yaml
services:
  - type: web
    name: turki-api
    runtime: python
    plan: free
    buildCommand: pip install -r requirements.txt
    startCommand: uvicorn server:app --host 0.0.0.0 --port $PORT --workers 2
    envVars:
      - key: MONGO_URL
        sync: false
      - key: DB_NAME
        value: turki
      - key: JWT_SECRET
        generateValue: true
      - key: APP_URL
        value: https://turki.vercel.app
      - key: TELEGRAM_LINK
        value: https://t.me/turki_group
      - key: ADMIN_EMAIL
        value: admin@yourdomain.com
      - key: ADMIN_PASSWORD
        generateValue: true
      - key: RESEND_API_KEY
        sync: false
      - key: RESEND_FROM_EMAIL
        value: onay@yourdomain.com
      - key: EMAIL_FROM_NAME
        value: TURKİ
      - key: USE_MONGO_MOCK
        value: "false"
    healthCheckPath: /docs
    autoDeploy: true
```

---

## 🐳 Docker ile Local Production Testi

```bash
# 1. Environment dosyasını hazırlayın
cp .env.docker .env
# .env dosyasını düzenleyin

# 2. Docker Compose ile başlatın
docker-compose up -d --build

# 3. Test edin
# Frontend: http://localhost:3000
# Backend:  http://localhost:8000
# API Docs: http://localhost:8000/docs

# 4. Durdurun
docker-compose down
```

---

## 💰 Maliyet Özeti (Aylık)

| Servis | Free Tier | Ücretsiz Kaldığı Sürece |
|--------|-----------|-------------------------|
| MongoDB Atlas | 512 MB | Sınırsız |
| Render Backend | 750 saat/ay | ~25 gün sürekli çalışırsa yeterli |
| Vercel Frontend | 100 GB BW | Normal trafik için yeterli |
| Resend Email | 3.000/ay | Normal kullanım için yeterli |
| Cloudflare DNS | Sınırsız | Sınırsız |

**Toplam: $0/ay** ✨

---

## 🚨 Önemli Güvenlik Notları

1. **JWT_SECRET**: Production'da `python -c "import secrets; print(secrets.token_urlsafe(32))"` ile yeni üretilen key kullanın
2. **ADMIN_PASSWORD**: Güçlü, benzersiz şifre kullanın
3. **MongoDB**: Network Access'te `0.0.0.0/0` yerine Render IP'lerini ekleyin (güvenlik için)
4. **CORS**: `server.py` dosyasında `allow_origins=["https://turki.vercel.app"]` yapın
5. **Rate Limiting**: Render Free tier'da DDOS koruması var, ekstra gerekmez

---

## 🔄 CI/CD (GitHub Actions)

`.github/workflows/deploy.yml` oluşturarak otomatik deploy:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - run: cd backend && pip install -r requirements.txt
      # Render auto-deploy handles the rest

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: cd frontend && npm ci --legacy-peer-deps && npm run build
      # Vercel auto-deploy handles the rest
```

---

## 🆘 Sorun Giderme

| Sorun | Çözüm |
|-------|-------|
| CORS hatası | `server.py` → `allow_origins=["https://your-frontend.com"]` |
| MongoDB timeout | Atlas Network Access → `0.0.0.0/0` ekleyin |
| Email gelmiyor | Resend dashboard → Logs kontrol edin, domain verified mi? |
| Render sleep | Free tier 15 dk inaktifte uyur, ilk istek 30-60 sn sürer |
| Vercel 404 | `vercel.json` ile SPA routing ekleyin |

---

## 📞 Destek

- Render Docs: https://render.com/docs
- Vercel Docs: https://vercel.com/docs
- MongoDB Atlas: https://www.mongodb.com/docs/atlas/
- Resend Docs: https://resend.com/docs

**Deployment tamamlandı! 🎉**