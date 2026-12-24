# HayalHanem — CLAUDE.md

**HayalHanem** ("Hayallerini Gökyüzüne Bırak"): Türkçe, İslami içerikli hayal/dua zaman kapsülü SaaS platformu. Kullanıcılar hayallerini yazıp mühürler, belirlenen aralıklarda (1/3/6/12 ay) e-posta hatırlatması alır ve günlük ayet/hadis/dua ilhamı görür.

## Monorepo Yapısı (npm workspaces)

- `apps/web` (`@hayalhanem/web`): Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS 3, Framer Motion, Supabase SSR/JS
- `apps/api` (`@hayalhanem/api`): Node.js 20+, Express 4, TypeScript (`tsx watch`), Supabase service-role + user-scoped client, Resend, Iyzipay, node-cron, Zod, Helmet, Morgan
- `packages/shared` (`@hayalhanem/shared`): Paylaşılan TypeScript tipleri, plan limitleri (`PLAN_LIMITS`) ve fiyatlandırma (`PLAN_PRICING`)
- `packages/database` (`@hayalhanem/database`): `schema.sql` (PostgreSQL + Supabase RLS + triggers) ve `seed.sql` (105 `INSERT` satırı)
- `docs/`: `README.md`, `API.md`, `DEPLOYMENT.md`, `CLAUDE_HANDOFF.md` (tam geçiş ve teknik denetim raporu)

Detaylı geçiş ve bulgu listesi için `docs/CLAUDE_HANDOFF.md` dosyasını oku.

## Komutlar

Kök dizinden (`npm workspaces`):

```bash
npm run dev:web      # Next.js frontend → http://localhost:3000
npm run dev:api      # Express API (tsx watch) → http://localhost:4000
npm run build        # Tüm workspace build
npm run build:web    # Sadece web build
npm run build:api    # Sadece api tsc build (dist/)
npm run lint         # Tüm workspace lint
npm run test         # Jest (--passWithNoTests; şu an test dosyası yok)
```

## Mimari & Konvansiyonlar

- **Dil:** UI, API hata/başarı mesajları, yorumlar ve kullanıcıya yönelik metinler **Türkçe**. Kod tanımlayıcıları (değişken/tip/dosya) İngilizce, route/domain isimleri karışık (`/giris`, `/kayit`, `/hayal-yaz`, `/abonelik`, `/dashboard`; API `/api/dreams`, `/api/inspirations`, `/api/subscribe`, `/api/webhooks/iyzico`, `/api/admin`).
- **API Base URL:** `NEXT_PUBLIC_API_URL` (`http://localhost:4000/api` formatında — `/api` sonekini **içerir**). `apps/web/lib/api.ts` içindeki `fetchApi` wrapper'ı bu sözleşmeye uyar; doğrudan `fetch` çağırırken `/api/api/...` çiftlemesinden kaçın.
- **Auth & Güvenlik:**
  - API `Authorization: Bearer <supabase_jwt>` doğrular (`apps/api/src/middleware/auth.ts`).
  - Admin yetkisi **yalnızca** `user.app_metadata.role === 'admin'` veya `ADMIN_EMAILS` ile kontrol edilir (`adminGuard.ts`). `user_metadata.role` asla kullanılmaz.
  - `apps/api/src/config/env.ts` Zod ile tüm env değişkenlerini başlangıçta doğrular; kök `.env` dosyasını okur.
  - Demo modu (`apps/web/lib/supabase.ts`): `NEXT_PUBLIC_SUPABASE_URL` veya `NEXT_PUBLIC_SUPABASE_ANON_KEY` eksik ya da `placeholder` içeriyorsa mock istemciye düşer.
- **Veritabanı (`packages/database/schema.sql`):**
  - Tablolar: `users`, `dreams`, `reminders`, `inspirations`, `subscriptions`, `daily_inspirations`
  - Trigger'lar: `trg_users_updated_at`, `trg_dreams_count` (`dream_count` sadece DB trigger ile güncellenir — API'de manuel artırma/azaltma yapma!), `trg_dreams_set_reminders`
  - Fonksiyonlar: `fn_calculate_remind_at`, `increment_inspiration_used_count`
  - Tüm tablolarda RLS açık. `subscriptions.iyzico_payment_token` üzerinde unique index var (webhook idempotency).
- **Planlar (`packages/shared/types/user.ts`):**
  - `free` (Tohum): max 3 hayal, `[1]` ay
  - `flower` (Çiçek): sınırsız, `[1,3,6,12]` ay, ₺79/ay · ₺699/yıl
  - `oak` (Meşe): sınırsız, `[1,3,6,12]` ay, AI analiz + 3 kişilik aile paylaşımı (henüz uygulanmadı), ₺149/ay · ₺1299/yıl
- **Cron İşleri (`Europe/Istanbul`):**
  - `inspirationCron`: `5 0 * * *` (00:05)
  - `reminderCron`: `0 9 * * *` (09:00)
  - `renewalCron`: `0 10 * * *` (10:00)
  - Graceful shutdown için tüm görevler `stop*Cron()` ile durdurulur.
- **Tasarım Sistemi (`apps/web/tailwind.config.ts`):**
  - Koyu tema (`dark`), `primary` (`#0d1b3e`), `accent` (`#c9a84c`), `surface` (`#faf8f3`)
  - Fontlar: `Playfair Display` (`font-playfair`), `Crimson Pro` (`font-crimson`), `Amiri` (`font-amiri`)

## Bilinen Kritik Hatalar & Eksikler (İlk Düzeltilecekler)

1. **`/api/api/...` çift URL hatası:** `apps/web/components/forms/LoginForm.tsx`, `RegisterForm.tsx` ve `apps/web/app/(main)/abonelik/page.tsx` dosyaları `${NEXT_PUBLIC_API_URL}/api/...` çağırıyor; `.env.example` ve `lib/api.ts` ise `NEXT_PUBLIC_API_URL`'in zaten `/api` ile bittiğini varsayıyor. Hepsi `apps/web/lib/api.ts` üzerinden geçirilmeli.
2. **Çift kayıt akışı:** `RegisterForm.tsx` önce `supabase.auth.signUp()` çağırıp sonra `POST /api/auth/register` (içinde `auth.admin.createUser()`) çağırıyor — 409/çakışma riski.
3. **E-posta şablon isim uyumsuzluğu:** `apps/api/src/services/mail/mailService.ts`, `welcome/reminder/fulfilled/weekly/renewal.html` arıyor; ancak `apps/api/src/services/mail/templates/` altında `mail_welcome.html`, `mail_reminder_1m.html`, `mail_reminder_3m.html`, `mail_reminder_6m.html`, `mail_reminder_1y.html`, `mail_fulfilled.html`, `mail_weekly.html`, `mail_renewal.html` var. Şu an hep inline fallback şablonları çalışıyor. Ayrıca `sendRenewalEmail` linki `/settings/subscription` yerine `/abonelik` olmalı.
4. **Şema / API uyumsuzluğu (`reminders.note`):** `PUT /api/dreams/:id/fulfill` (`apps/api/src/routes/dreams.ts`) `reminders.note` alanını güncelliyor ama `schema.sql` içindeki `reminders` tablosunda `note` sütunu yok.
5. **Webhook imza kontrolü:** `apps/api/src/middleware/webhookSignature.ts` içinde `x-iyz-signature` başlığı hiç gelmezse production'da bile `next()` çağrılıyor (eksik header reddedilmeli).
6. **Dashboard statik:** `apps/web/app/(main)/dashboard/page.tsx` şu an sabit placeholder değerler (`3`, `0`, `15 Ağustos 2026`) gösteriyor; `getDreams()` ve `getDashboardStats()` bağlanmalı.
7. **Yerel `.env` eksik anahtarları:** `.env`, `apps/api/.env`, `apps/web/.env` dosyalarında sadece 5 anahtar var (`NODE_ENV`, `APP_URL`, `SUPABASE_URL`, `RESEND_FROM_NAME`, `JWT_SECRET`). `env.ts` Zod doğrulaması eksik zorunlu anahtarlar yüzünden API'yi başlatmaz (`.env.example` referans alınmalı).
8. **Git & Docker & Test:** Klasör henüz bir git deposu değil (`git init` yapılmamış). `docker-compose.yml`, var olmayan `apps/web/Dockerfile` ve `apps/api/Dockerfile` dosyalarını işaret ediyor. Test dosyası yok.

## Güvenlik Kuralları

- `.env` dosyalarındaki gerçek değerleri asla okuma, commit etme veya çıktıya/dokümantasyona yapıştırma.
- Production'da `placeholder` değerler `env.ts` tarafından reddedilir.
- Loglarda token veya e-posta gibi kişisel verileri (KVKK) maskele.
