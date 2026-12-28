# HayalHanem — Deployment Kılavuzu

## Mimari Genel Bakış

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Vercel     │────▶│   Railway    │────▶│  Supabase    │
│   (Web)      │     │   (API)      │     │  (Database)  │
│   Next.js    │     │   Express    │     │  PostgreSQL  │
└──────────────┘     └──────────────┘     └──────────────┘
                           │
                     ┌─────┴─────┐
                     │           │
                ┌────▼───┐ ┌────▼───┐
                │ Resend │ │ Iyzico │
                │ (Mail) │ │ (Pay)  │
                └────────┘ └────────┘
```

---

## 1. Supabase Kurulumu

### Proje Oluşturma
1. [supabase.com](https://supabase.com) → New Project
2. Region: Frankfurt (eu-central-1) — Türkiye'ye en yakın
3. Password belirle (güvenli)
4. Settings → API Keys: Publishable key ve Secret key oluştur
5. Kökteki `.env` dosyasına yaz (apps/web için ayrı dosya gerekmez):
   - `NEXT_PUBLIC_SUPABASE_URL`: Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: publishable key (`sb_publishable_...`)
   - `SUPABASE_SERVICE_ROLE_KEY`: secret key (`sb_secret_...`)

Yeni projelerde eski `anon` ve `service_role` anahtarları yoktur; değişken adları eski adlarıyla kaldı.

### Veritabanı Şeması
1. SQL Editor'e git
2. `packages/database/schema.sql` içeriğini çalıştır
3. `packages/database/seed.sql` içeriğini çalıştır
4. `npm run kontrol` ile kurulumu doğrula (anahtarları ekrana yazmaz)

### Auth Ayarları
1. Authentication → Settings
2. Site URL: `https://yourdomain.com`
3. Redirect URLs ekle: `https://yourdomain.com/**`
4. Email templates özelleştir (opsiyonel)

---

## 2. Resend.com Kurulumu

1. [resend.com](https://resend.com) → Hesap oluştur
2. Domain doğrula (DNS kayıtları ekle)
3. API Key oluştur
4. Gönderici adres: `hayalhanem@yourdomain.com`

### DNS Kayıtları
```
TYPE  NAME                    VALUE
TXT   _dmarc.yourdomain.com   v=DMARC1; p=none
TXT   yourdomain.com          v=spf1 include:amazonses.com ~all
CNAME resend._domainkey       [Resend tarafından verilir]
```

---

## 3. Iyzico Kurulumu

1. [iyzico.com](https://iyzico.com) → Merchant hesabı aç
2. Sandbox API key'lerini al
3. Webhook URL ayarla: `https://api.yourdomain.com/api/webhooks/iyzico`

Webhook imzası (`X-IYZ-SIGNATURE-V3`) için entegrasyon@iyzico.com adresinden özelliği açtır.
Kod tek çekim yapar, yinelenen abonelik planı tanımlamak gerekmez.

**Satışı açmadan önce:** `iyzicoService.ts` içindeki alıcı telefonu, TCKN ve adres şu an yer
tutucudur; gerçek bilgi toplanmalı. Akış sandbox'ta uçtan uca denenmeli. Sonra iki
`PAYMENTS_ENABLED` değişkeni `true` yapılır.

---

## 4. Vercel Deployment (Frontend)

### Otomatik Deploy
1. [vercel.com](https://vercel.com) → Import Git Repository
2. Framework: Next.js
3. Root Directory: `apps/web`
4. Build Command: `npm run build`
5. Output Directory: `.next`

### Environment Variables (Vercel Dashboard)
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NEXT_PUBLIC_CONTACT_EMAIL=iletisim@yourdomain.com
NEXT_PUBLIC_PAYMENTS_ENABLED=false
```

### Domain Ayarı
1. Settings → Domains
2. `yourdomain.com` ve `www.yourdomain.com` ekle
3. DNS kayıtlarını güncelle

---

## 5. Railway Deployment (API)

### Otomatik Deploy
1. [railway.app](https://railway.app) → New Project
2. Deploy from GitHub repo
3. Root Directory: deponun kökü (paylaşılan paket için gerekli)
4. Build Command: `npm run build:api`
5. Start Command: `npm start -w apps/api`
6. Tek kopya (replica) çalıştır: rate limiter bellekte tutulur

### Environment Variables (Railway Dashboard)
```
NODE_ENV=production
API_PORT=4000
API_URL=https://api.yourdomain.com
TRUST_PROXY=1
PAYMENTS_ENABLED=false
SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
RESEND_API_KEY=re_xxx
RESEND_FROM_EMAIL=hayalhanem@yourdomain.com
RESEND_FROM_NAME=HayalHanem
IYZICO_API_KEY=xxx
IYZICO_SECRET_KEY=xxx
IYZICO_BASE_URL=https://api.iyzipay.com
APP_URL=https://yourdomain.com
JWT_SECRET=xxx
CRON_TIMEZONE=Europe/Istanbul
```

### Custom Domain
1. Settings → Networking → Custom Domain
2. `api.yourdomain.com` ekle
3. CNAME kaydı: `api → xxx.up.railway.app`

---

## 6. DNS Yapılandırması

```
TYPE    NAME    VALUE                   TTL
A       @       76.76.21.21 (Vercel)    300
CNAME   www     cname.vercel-dns.com    300
CNAME   api     xxx.up.railway.app      300
```

---

## 7. SSL/TLS

- **Vercel**: Otomatik Let's Encrypt SSL
- **Railway**: Otomatik SSL
- **Supabase**: Dahili SSL

---

## 8. Post-Deployment Kontrol Listesi

- [ ] Yasal sayfalardaki köşeli parantezli yerler dolduruldu, hukukçu onayladı, `draft` kaldırıldı
- [ ] Kayıtta e-posta doğrulaması açıldı (şu an `email_confirm: true`, adres doğrulanmıyor)
- [ ] İlham sözlerinin kaynakları kontrol edildi
- [ ] Supabase bağlantısı çalışıyor
- [ ] Auth akışı (kayıt/giriş) çalışıyor
- [ ] API endpoint'leri yanıt veriyor
- [ ] Cron job'lar çalışıyor (log kontrol)
- [ ] Email gönderimi test edildi
- [ ] Iyzico sandbox ödeme testi yapıldı
- [ ] Mobile responsive kontrol (320px-1440px)
- [ ] SSL sertifikaları aktif
- [ ] Error tracking kuruldu (opsiyonel: Sentry)
- [ ] Analytics kuruldu (opsiyonel: Plausible)

---

## 9. Monitoring

### Önerilen Araçlar
- **Uptime**: BetterUptime veya UptimeRobot
- **Error Tracking**: Sentry
- **Analytics**: Plausible (GDPR uyumlu)
- **Logs**: Railway dahili logları

### Health Check
```
GET https://api.yourdomain.com/api/health
→ { "success": true, "data": { "status": "healthy", ... } }
```
