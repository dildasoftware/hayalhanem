> **Tarihsel belge.** 24 Aralık 2026'daki ilk durumu anlatır; buradaki hataların çoğu düzeltildi. Güncel durum için kökteki `CLAUDE.md`.

# HayalHanem — Claude Geçiş & Teknik Devir Dökümanı

> **Hazırlanma Tarihi:** 24 Aralık 2026  
> **Proje Konumu:** `c:\Users\hp\HayalHanem`  
> **Amaç:** Projeyi Claude Code veya Claude.ai Projects ortamına eksiksiz devretmek. Gizli anahtar (`.env` değeri) **içermez**.

---

## 1. Hızlı Başlangıç (Claude için)

### Claude Code kullanıyorsan
Proje kökünde [`CLAUDE.md`](../CLAUDE.md) dosyası hazırdır; Claude Code bu klasörde açıldığında proje yapısını, komutları ve bilinen hataları otomatik olarak okur. İlk önerilen adımlar:
1. `git init` ile sürüm kontrolünü başlat (`.gitignore` hazır).
2. Bölüm 7'deki kritik hatalardan başla (`/api/api/...`, `mailService` şablon adları, `reminders.note`, `webhookSignature`, `RegisterForm`).
3. Yerel `.env` dosyasını `.env.example`'a göre tamamla.

### Claude.ai (Web / Desktop Project) kullanıyorsan
1. Yeni bir Claude Project oluştur.
2. Bu dosyayı (`docs/CLAUDE_HANDOFF.md`) ve `CLAUDE.md` dosyasını Project Knowledge olarak yükle.
3. Gerekirse kaynak kodları `node_modules`, `.next`, `dist`, `.env` **hariç** zipleyip paylaş veya ilgili dosyaları ekle.
4. Bölüm 9'daki başlangıç prompt'unu kullan.

---

## 2. Ürün Özeti

**HayalHanem** ("Hayallerini Gökyüzüne Bırak"): Kullanıcıların hayallerini, dualarını ve hedeflerini yazıp zaman kapsülüne mühürlediği, belirlenen süreler sonunda (1/3/6/12 ay) e-posta hatırlatması aldığı ve günlük ayet/hadis/dua ilhamıyla desteklendiği İslami içerikli Türkçe SaaS platformu.

### Abonelik Planları (`packages/shared/types/user.ts`)
| Plan | Kod | Fiyat | Limitler |
|---|---|---|---|
| Tohum | `free` | Ücretsiz | Max 3 hayal, sadece 1 ay hatırlatma |
| Çiçek | `flower` | ₺79/ay · ₺699/yıl | Sınırsız hayal, 1/3/6/12 ay hatırlatma, haftalık mail, paylaşım kartı, reklamsız |
| Meşe | `oak` | ₺149/ay · ₺1299/yıl | Çiçek + AI analiz + 3 kişilik aile paylaşımı (henüz geliştirilmedi) |

---

## 3. Teknoloji Yığını & Dağıtım Hedefi

| Katman | Teknoloji | Hedef Hosting |
|---|---|---|
| Frontend | Next.js 14.2 (App Router), React 18, TypeScript 5.6, Tailwind CSS 3.4, Framer Motion 11 | Vercel (`apps/web`) |
| Backend | Node.js 20+, Express 4.21, TypeScript 5.5 (`tsx watch`), Zod, Helmet, Morgan, node-cron | Railway (`apps/api`) |
| DB & Auth | Supabase (PostgreSQL + RLS + Supabase Auth) | Supabase (eu-central-1) |
| E-posta | Resend SDK v4 | Resend.com |
| Ödeme | Iyzipay (`iyzipay` v1.0.49) | Iyzico |
| Shared | `@hayalhanem/shared` (TS tip + sabitler) | Workspace |

---

## 4. Dosya Haritası

```text
HayalHanem/
├── CLAUDE.md
├── package.json                  # npm workspaces (apps/*, packages/*)
├── docker-compose.yml            # Dockerfile'lar henüz eksik!
├── .env.example                  # Tüm ortam değişkeni şablonu
├── .gitignore
├── apps/
│   ├── api/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts          # Express giriş noktası, middleware, cron, graceful shutdown
│   │       ├── config/env.ts     # Zod env doğrulama (monorepo kök .env okur)
│   │       ├── middleware/
│   │       │   ├── auth.ts       # supabaseAdmin singleton + Bearer JWT doğrulama
│   │       │   ├── adminGuard.ts # app_metadata.role === 'admin' veya ADMIN_EMAILS
│   │       │   ├── rateLimiter.ts# In-memory sliding-window limiter
│   │       │   └── webhookSignature.ts # Iyzico HMAC-SHA1 imza kontrolü
│   │       ├── routes/
│   │       │   ├── auth.ts       # /register, /login, /logout, /me, /profile
│   │       │   ├── dreams.ts     # /, /stats, /:id, /:id/fulfill, DELETE /:id
│   │       │   ├── inspirations.ts # /, /random, POST / (admin)
│   │       │   ├── subscribe.ts  # /, /status, /cancel
│   │       │   ├── webhooks.ts   # POST /iyzico
│   │       │   └── admin.ts      # /users, /stats (admin)
│   │       ├── services/
│   │       │   ├── cron/
│   │       │   │   ├── inspirationCron.ts # 00:05 Europe/Istanbul
│   │       │   │   ├── reminderCron.ts    # 09:00 Europe/Istanbul
│   │       │   │   └── renewalCron.ts     # 10:00 Europe/Istanbul
│   │       │   ├── iyzico/iyzicoService.ts
│   │       │   └── mail/
│   │       │       ├── mailService.ts
│   │       │       └── templates/
│   │       │           ├── mail_welcome.html
│   │       │           ├── mail_reminder_1m.html
│   │       │           ├── mail_reminder_3m.html
│   │       │           ├── mail_reminder_6m.html
│   │       │           ├── mail_reminder_1y.html
│   │       │           ├── mail_fulfilled.html
│   │       │           ├── mail_weekly.html
│   │       │           └── mail_renewal.html
│   │       ├── types/iyzipay.d.ts
│   │       └── utils/{logger.ts, validators.ts}
│   └── web/
│       ├── package.json
│       ├── next.config.js        # transpilePackages: ['@hayalhanem/shared']
│       ├── tailwind.config.ts    # primary #0d1b3e, accent #c9a84c, surface #faf8f3
│       ├── tsconfig.json
│       ├── public/manifest.json  # ikon/og-image dosyaları henüz yok
│       ├── app/
│       │   ├── layout.tsx, globals.css, page.tsx
│       │   ├── (auth)/{layout.tsx, giris/page.tsx, kayit/page.tsx}
│       │   └── (main)/{layout.tsx, dashboard/page.tsx, hayal-yaz/page.tsx, abonelik/page.tsx}
│       ├── components/
│       │   ├── animations/       # ConfettiCelebration, InspirationSlider, KufiLoader, MoonRise, ParallaxBackground, PrayingHands, SealAnimation, StarField
│       │   ├── forms/            # DreamForm, LoginForm, RegisterForm
│       │   ├── islamic/          # AyetCard, CalligraphyAccent, GeometricPattern
│       │   ├── layout/           # Footer, Header, MobileNav
│       │   └── ui/               # Badge, Button, Card, Input, Modal
│       ├── hooks/useAuth.ts
│       └── lib/{api.ts, constants.ts, supabase.ts}
├── packages/
│   ├── database/
│   │   ├── package.json
│   │   ├── schema.sql            # 526 satır, 6 tablo, RLS, trigger, RPC
│   │   └── seed.sql              # 787 satır, 105 INSERT
│   └── shared/
│       ├── package.json
│       └── types/{index.ts, dream.ts, user.ts, inspiration.ts, subscription.ts}
└── docs/{README.md, API.md, DEPLOYMENT.md, CLAUDE_HANDOFF.md}
```

---

## 5. Veritabanı Şeması Özeti (`packages/database/schema.sql`)

### Enum Tipleri
- `dream_category`: `kariyer`, `aile`, `saglik`, `maddi`, `manevi`, `egitim`, `diger`
- `dream_status`: `active`, `fulfilled`, `abandoned`
- `reminder_response`: `yes`, `partial`, `no`, `no_response`
- `plan_type`: `free`, `flower`, `oak`
- `subscription_status`: `active`, `cancelled`, `expired`, `trial`
- `billing_cycle`: `monthly`, `yearly`
- `inspiration_source_type`: `quran`, `hadith`, `scholar`, `dua`
- `inspiration_category`: `sabir`, `tevekkul`, `dua`, `niyet`, `hayirli_serli`, `sukur`, `umut`, `sebat`

### Tablolar
- `users`: `id`, `email`, `name`, `avatar_url`, `plan`, `plan_expires_at`, `dream_count` (trigger ile yönetilir), `timezone`, `created_at`, `updated_at`
- `dreams`: `id`, `user_id`, `title`, `content`, `category`, `remind_intervals` (jsonb), `remind_at` (timestamptz[]), `next_remind_at`, `reminded_count`, `status`, `fulfilled_at`, `is_private`, `tags`, `created_at`
- `reminders`: `id`, `dream_id`, `user_id`, `scheduled_at`, `sent_at`, `month_number`, `response`, `responded_at`, `created_at` *(⚠️ `note` sütunu yok)*
- `inspirations`: `id`, `text`, `arabic_text`, `source`, `source_type`, `category`, `used_count`, `is_active`, `created_at`
- `subscriptions`: `id`, `user_id`, `plan`, `status`, `iyzico_subscription_reference_code`, `iyzico_customer_reference_code`, `iyzico_payment_token` (UNIQUE), `amount`, `currency`, `billing_cycle`, `start_date`, `end_date`, `cancelled_at`, `created_at` *(⚠️ `last_renewal_email_sent` sütunu yok)*
- `daily_inspirations`: `id`, `date` (UNIQUE), `inspiration_id`, `created_at`

### Trigger & Fonksiyonlar
- `trg_users_updated_at` → `fn_set_updated_at()`
- `trg_dreams_count` → `fn_update_dream_count()` (INSERT/DELETE/UPDATE OF status; yalnızca `active` hayaller sayılır)
- `trg_dreams_set_reminders` → `fn_set_dream_reminders()` + `fn_calculate_remind_at()`
- `increment_inspiration_used_count(inspiration_id uuid)` (atomik artırma RPC)

---

## 6. API Endpoint Özeti (`apps/api/src/index.ts`)

Base: `http://localhost:4000/api`

| Method | Path | Auth | Not |
|---|---|---|---|
| GET | `/health` | Hayır | Sunucu sağlık kontrolü |
| POST | `/auth/register` | Hayır (10/dk) | `auth.admin.createUser` + `public.users` insert (hata olursa rollback) |
| POST | `/auth/login` | Hayır (10/dk) | Email + şifre → session token |
| POST | `/auth/logout` | Bearer | `admin.signOut(userId)` |
| GET | `/auth/me` | Bearer | Kullanıcı profili |
| PUT | `/auth/profile` | Bearer | `name`, `avatar_url`, `timezone` |
| POST | `/dreams` | Bearer | Plan limiti + allowed intervals kontrolü + `reminders` insert |
| GET | `/dreams` | Bearer | `page`, `limit`, `status`, `category`, `search` |
| GET | `/dreams/stats` | Bearer | Dashboard özet istatistikleri (`/:id`'den önce tanımlı) |
| GET | `/dreams/:id` | Bearer | Tek hayal + `reminders` listesi |
| PUT | `/dreams/:id/fulfill` | Bearer | `response`, `note` (⚠️ `reminders.note` sütunu eksik!) |
| DELETE | `/dreams/:id` | Bearer | Soft delete (`status = 'abandoned'`) + gönderilmemiş reminder'ları siler |
| GET | `/inspirations` | Hayır | Günün ilhamı (yoksa en az kullanılanı seçip kaydeder) |
| GET | `/inspirations/random` | Hayır | Rastgele aktif ilham |
| POST | `/inspirations` | Bearer + Admin | Yeni ilham ekleme |
| POST | `/subscribe` | Bearer | Body: `{ plan, billing_cycle }` (`docs/API.md`'de yanlışlıkla `billingCycle` yazıyor!) |
| GET | `/subscribe/status` | Bearer | Aktif/son abonelik + süre dolum kontrolü |
| POST | `/subscribe/cancel` | Bearer | Iyzico iptal + lokal `cancelled` |
| POST | `/webhooks/iyzico` | HMAC-SHA1 | Idempotent (`iyzico_payment_token`). Hata olsa da 200 döner |
| GET | `/admin/users` | Bearer + Admin | Sayfalanmış kullanıcı listesi (`?search=`) |
| GET | `/admin/stats` | Bearer + Admin | Platform istatistikleri |

---

## 7. Kod İncelemesinde Tespit Edilen Gerçek Hatalar ve Eksikler

### Kritik / Yüksek Öncelik
1. **Çift `/api/api/...` URL riski:**
   - `.env.example` ve `apps/web/lib/api.ts`: `NEXT_PUBLIC_API_URL=http://localhost:4000/api`
   - `LoginForm.tsx` (satır 33), `RegisterForm.tsx` (satır 47) ve `abonelik/page.tsx` (satır 46): `${process.env.NEXT_PUBLIC_API_URL}/api/...` kullanıyor!
   - **Çözüm:** Tüm çağrıları `apps/web/lib/api.ts` içine taşıyıp tek sözleşme kullan.
2. **Çift kayıt akışı (`RegisterForm.tsx`):**
   - Önce client'ta `supabase.auth.signUp()` çağrılıyor, ardından `POST /api/auth/register` (`auth.admin.createUser()`) çağrılıyor. Aynı e-posta için 409/tutarsızlık üretir.
3. **E-posta şablon dosyası uyumsuzluğu (`mailService.ts`):**
   - Kod `loadTemplate('welcome' | 'reminder' | 'fulfilled' | 'weekly' | 'renewal')` çağırıyor.
   - `templates/` klasöründe dosyalar `mail_welcome.html`, `mail_reminder_1m.html`, `mail_reminder_3m.html`, `mail_reminder_6m.html`, `mail_reminder_1y.html`, `mail_fulfilled.html`, `mail_weekly.html`, `mail_renewal.html`.
   - Bu yüzden şu an **tüm mailler fallback HTML ile** gönderiliyor. Ayrıca `sendRenewalEmail` linki `/settings/subscription` yerine `/abonelik` olmalı.
4. **`reminders.note` sütunu eksik:**
   - `apps/api/src/routes/dreams.ts` `PUT /:id/fulfill` içinde `reminders` tablosuna `note` yazmaya çalışıyor ama `schema.sql`'de `note` sütunu yok.
5. **Webhook imza başlığı atlanabiliyor (`webhookSignature.ts`):**
   - Production'da `x-iyz-signature` başlığı hiç gönderilmezse `if (receivedSignature)` bloğuna girmeden `next()` çağrılıyor. Başlık yoksa 401 dönülmeli.
6. **`renewalCron.ts` tekrar e-posta riski:**
   - Yorumda `last_renewal_email_sent` ile duplicate koruması yazıyor ama ne `schema.sql`'de bu sütun var ne de kodda kontrol ediliyor.
7. **Yerel `.env` dosyaları eksik:**
   - Kök `.env`, `apps/api/.env`, `apps/web/.env` dosyalarında yalnızca 5 anahtar mevcut: `NODE_ENV`, `APP_URL`, `SUPABASE_URL`, `RESEND_FROM_NAME`, `JWT_SECRET`.
   - `.env.example`'daki diğer zorunlu anahtarlar eksik olduğu için API başlangıçta Zod doğrulamasından geçemez.

### Orta Öncelik / Eksik Özellikler
8. **`dashboard/page.tsx` statik placeholder:** Hardcoded `3`, `0`, `15 Ağustos 2026` gösteriyor; gerçek `getDashboardStats()` ve `getDreams()` çağrısı bağlanmalı.
9. **`docs/API.md` uyumsuzluğu:** `POST /api/subscribe` için `billingCycle` yazıyor; backend `billing_cycle` bekliyor.
10. **`iyzicoService.ts` TODO alanları:** `gsmNumber` (`+905000000000`) ve `identityNumber` (`00000000000`) placeholder; production Iyzico için gerçek kullanıcı bilgisi/onayı gerekebilir.
11. **Eksik statik/yasal sayfalar:** `constants.ts` içindeki `FOOTER_LINKS` → `/yardim`, `/iletisim`, `/sss`, `/gizlilik`, `/kullanim-sartlari`, `/kvkk` sayfaları henüz yok.
12. **Eksik görsel/PWA varlıkları:** `app/layout.tsx` → `/og-image.png`, `/favicon.ico`, `/favicon-16x16.png`, `/apple-touch-icon.png` `apps/web/public/` içinde yok.
13. **Eksik Docker & Git & Test:**
    - Klasör henüz git deposu değil (`git init` yapılmamış).
    - `docker-compose.yml`, olmayan `apps/web/Dockerfile` ve `apps/api/Dockerfile` dosyalarına referans veriyor.
    - Test dosyası yok (`jest --passWithNoTests`).
14. **Rate limiter in-memory:** Yatay ölçekleme için ileride Redis gerekebilir.
15. **Ödeme/Plan özellikleri:** Haftalık özet e-postası cron'u, Meşe planı AI analiz ve aile paylaşımı, paylaşılabilir tebrik kartı henüz uygulanmadı.

---

## 8. Ortam Değişkenleri (Sadece Anahtar Adları)

Kaynak: `.env.example`

- **Ortak:** `NODE_ENV`, `APP_URL`, `CRON_TIMEZONE`
- **Frontend (`apps/web`):** `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **API (`apps/api`):** `API_PORT`, `API_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RESEND_FROM_NAME`, `IYZICO_API_KEY`, `IYZICO_SECRET_KEY`, `IYZICO_BASE_URL`, `JWT_SECRET` (min 32 karakter), `ADMIN_EMAILS`

---

## 9. Claude İçin Hazır Başlangıç Prompt'u

Aşağıdaki metni yeni bir Claude Code veya Claude.ai oturumuna yapıştırabilirsin:

```text
Bu proje HayalHanem — Türkçe, İslami içerikli hayal zaman kapsülü SaaS monorepo'su
(apps/web: Next.js 14, apps/api: Express + TypeScript, packages/shared, packages/database).

Önce CLAUDE.md ve docs/CLAUDE_HANDOFF.md dosyalarını oku.
Özellikle "Bilinen Kritik Hatalar & Eksikler" bölümündeki maddeleri incele ve bana:
1. Hangi sırayla ilerlememiz gerektiğini özetle,
2. Onayımı aldıktan sonra düzeltmeleri tek tek uygula (önce /api/api çiftleme, RegisterForm çift kayıt, mailService şablon eşleşmesi, reminders.note şema/API uyumu, webhookSignature eksik header kontrolü ve dashboard entegrasyonu).

Not: .env değerlerini asla ekrana yazma veya değiştirme. UI metinleri ve hata mesajları Türkçe olsun.
```
