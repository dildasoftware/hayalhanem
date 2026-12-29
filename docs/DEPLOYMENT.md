# HayalHanem — Deployment Kılavuzu

## Mimari

Site ve API tek yerde, Vercel'de yayınlanır: API `apps/web/pages/api/[...path].ts` ile sitenin
`/api` adresinde çalışır, zamanlanmış işleri `apps/web/vercel.json` tetikler. Veritabanı ve giriş
Supabase'de, e-posta Resend'dedir. Ayrı bir sunucu gerekmez.

Hobby planında zamanlanmış işler yazılan saatin içinde bir ara çalışır (ör. 09:00-09:59) ve
plan ticari olmayan kullanım içindir; satış açılırken Pro'ya geçilmelidir.

---

## Kısa yol: Supabase'i Vercel'den ekle

Anahtar kopyalamadan kurulur; aşağıdaki 1. bölümün anahtar adımları ve 4. bölümdeki ilk üç
değişken gerekmez.

1. Vercel → proje → **Storage** → Supabase → bölge **Frankfurt**, plan **Free**. Vercel anahtarları
   projeye kendisi yazar; uygulama `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ve `SUPABASE_SECRET_KEY`
   adlarını da tanır.
2. Supabase'i aç → **SQL Editor** → önce `packages/database/schema.sql`, sonra `seed.sql`.
3. Vercel → **Settings → Environment Variables**: `CRON_SECRET`, `NEXT_PUBLIC_CONTACT_EMAIL` ve
   `npm run bildirim-anahtari` komutunun verdiği iki `VAPID_...` değeri.
4. **Deployments → Redeploy**. Sarı "Deneme sürümü" şeridi kaybolursa gerçek sürüm yayındadır.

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
4. "Confirm email" açık kalsın. Mailleri Supabase değil API gönderir; şablon ayarı gerekmez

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
3. Webhook URL ayarla: `https://yourdomain.com/api/webhooks/iyzico`

Webhook imzası (`X-IYZ-SIGNATURE-V3`) için entegrasyon@iyzico.com adresinden özelliği açtır.
Kod tek çekim yapar, yinelenen abonelik planı tanımlamak gerekmez.

**Satışı açmadan önce:** `iyzicoService.ts` içindeki alıcı telefonu, TCKN ve adres şu an yer
tutucudur; gerçek bilgi toplanmalı. Akış sandbox'ta uçtan uca denenmeli. Sonra iki
`PAYMENTS_ENABLED` değişkeni `true` yapılır.

---

## 4. Yayın (Vercel)

1. [vercel.com](https://vercel.com) → Import Git Repository → `hayalhanem`
2. **Root Directory: `apps/web`** (gerisi kendiliğinden bulunur)
3. Environment Variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
CRON_SECRET=en az 16 karakterlik rastgele bir metin
NEXT_PUBLIC_CONTACT_EMAIL=insanların yazabileceği adres
VAPID_PUBLIC_KEY=   # ikisi: npm run bildirim-anahtari
VAPID_PRIVATE_KEY=
```

Resend hazır olunca `RESEND_API_KEY` ve `RESEND_FROM_EMAIL` eklenir. Bunlar yokken site çalışır
ama e-posta gitmez (telefon bildirimi gider), kayıtta adres doğrulanmaz ve şifre yenilenemez. Kendi alan adın olunca
`APP_URL` ve `NEXT_PUBLIC_APP_URL` de eklenir; yoksa Vercel'in verdiği adres kullanılır.

`NEXT_PUBLIC_` ile başlayan bir değer değişince yeniden deploy etmek gerekir.

## 5. Alternatif: ayrı API sunucusu

Kök klasörden `npm run build:api`, sonra `npm start -w apps/api`. `NODE_ENV=production`,
`API_PORT`, `APP_URL`, `TRUST_PROXY=1` ve sitede `NEXT_PUBLIC_API_URL=https://api.../api` gerekir.
Zamanlanmış işleri sunucu kendisi yürütür; `vercel.json` içindeki `crons` kaldırılmalıdır.

---

## 6. Post-Deployment Kontrol Listesi

- [ ] Yasal sayfalardaki köşeli parantezli yerler dolduruldu, hukukçu onayladı, `draft` kaldırıldı
- [ ] Resend bağlı; kayıtta doğrulama maili ve şifre yenileme denendi
- [ ] İlham sözlerinin kaynakları kontrol edildi
- [ ] Supabase bağlantısı çalışıyor
- [ ] Auth akışı (kayıt/giriş) çalışıyor
- [ ] API endpoint'leri yanıt veriyor
- [ ] Cron job'lar çalışıyor (log kontrol)
- [ ] Email gönderimi test edildi
- [ ] Iyzico sandbox ödeme testi yapıldı
- [ ] Mobile responsive kontrol (320px-1440px)
- [ ] Error tracking kuruldu (opsiyonel: Sentry)
- [ ] Analytics kuruldu (opsiyonel: Plausible)

---

## 7. Monitoring

### Önerilen Araçlar
- **Uptime**: BetterUptime veya UptimeRobot
- **Error Tracking**: Sentry
- **Analytics**: Plausible (GDPR uyumlu)
- **Logs**: Vercel → Logs, zamanlanmış işler için Vercel → Cron Jobs

### Health Check
```
GET https://yourdomain.com/api/health
→ { "success": true, "data": { "status": "healthy", ... } }
```
