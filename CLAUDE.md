# HayalHanem — CLAUDE.md

**HayalHanem** ("Hayallerini Gökyüzüne Bırak"): Türkçe, İslami içerikli hayal/dua zaman kapsülü SaaS platformu. Kullanıcılar hayallerini yazıp mühürler, belirlenen aralıklarda (1 hafta, 1/3/6/12 ay) e-posta ve telefon bildirimiyle hatırlatma alır ve günlük ayet/hadis/dua ilhamı görür.

## Monorepo Yapısı (npm workspaces)

- `apps/web` (`@hayalhanem/web`): Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS 3, Framer Motion, Supabase SSR/JS
- `apps/api` (`@hayalhanem/api`): Node.js 20+, Express 4, TypeScript (`tsx watch`), Supabase service-role + user-scoped client, Resend, Iyzipay, node-cron, Zod, Helmet, Morgan
- `packages/shared` (`@hayalhanem/shared`): Paylaşılan TypeScript tipleri, plan limitleri (`PLAN_LIMITS`) ve fiyatlandırma (`PLAN_PRICING`)
- `packages/database` (`@hayalhanem/database`): `schema.sql` (PostgreSQL + Supabase RLS + triggers) ve `seed.sql` (105 `INSERT` satırı)
- `docs/`: `README.md`, `API.md`, `DEPLOYMENT.md`, `CLAUDE_HANDOFF.md` (tam geçiş ve teknik denetim raporu)

API sözleşmesi: `docs/API.md`. Yayın adımları: `docs/DEPLOYMENT.md`.

## Komutlar

Kök dizinden (`npm workspaces`):

```bash
npm run dev:web      # Site ve API birlikte → http://localhost:3000 (API /api altında)
npm run dev:api      # Yalnızca ayrı sunucu gerekiyorsa: Express + node-cron → http://localhost:4000
npm run build        # Tüm workspace build
npm run build:web    # Sadece web build
npm run build:api    # Sadece api tsc build (dist/)
npm run lint         # Tüm workspace lint
npm run test         # API (Jest) + veritabanı şeması (node:test, PGlite)
```

## Mimari & Konvansiyonlar

- **Dil:** UI, API hata/başarı mesajları, yorumlar ve kullanıcıya yönelik metinler **Türkçe**. Kod tanımlayıcıları (değişken/tip/dosya) İngilizce, route/domain isimleri karışık (`/giris`, `/kayit`, `/hayal-yaz`, `/abonelik`, `/dashboard`; API `/api/dreams`, `/api/inspirations`, `/api/subscribe`, `/api/webhooks/iyzico`, `/api/admin`).
- **Tek adres:** API (`apps/api/src/app.ts`) `apps/web/pages/api/[...path].ts` ile sitenin içinde çalışır, tek Vercel projesi yeter. API'de diskten okunan yeni bir dosya olursa `next.config.js` içindeki `outputFileTracingIncludes`'a ekle, yoksa yayında bulunmaz. Yanıttan sonra iş bırakma (`void send…`): sunucusuz ortamda yarıda kesilir.
- **API Base URL:** boşsa `/api`. Ayrı sunucu kullanılırsa `NEXT_PUBLIC_API_URL` (`/api` sonekini **içerir**). `apps/web/lib/api.ts` içindeki `fetchApi` wrapper'ı bu sözleşmeye uyar; doğrudan `fetch` çağırırken `/api/api/...` çiftlemesinden kaçın.
- **Auth & Güvenlik:**
  - API `Authorization: Bearer <supabase_jwt>` doğrular (`apps/api/src/middleware/auth.ts`).
  - Doğrulama ve şifre yenileme maillerini Supabase değil biz göndeririz (`services/accountLinks.ts`); Supabase'in yerleşik postası yalnızca proje ekibine gider. Bağlantı `/dogrula#kod=…` sayfasına gelir. Resend anahtarı yokken doğrulama istenmez.
  - Admin yetkisi **yalnızca** `user.app_metadata.role === 'admin'` veya `ADMIN_EMAILS` ile kontrol edilir (`adminGuard.ts`). `user_metadata.role` asla kullanılmaz.
  - `apps/api/src/config/env.ts` Zod ile tüm env değişkenlerini başlangıçta doğrular; kök `.env` dosyasını okur.
  - Demo modu (`apps/web/lib/supabase.ts`): `NEXT_PUBLIC_SUPABASE_URL` veya `NEXT_PUBLIC_SUPABASE_ANON_KEY` eksik ya da `placeholder` içeriyorsa mock istemciye düşer.
- **Veritabanı (`packages/database/schema.sql`):**
  - Tablolar: `users`, `dreams`, `reminders`, `intentions`, `journal_entries`, `inspirations`, `subscriptions`, `daily_inspirations`, `dream_steps`, `households`, `household_members`, `amens`, `household_letters`, `letter_pages`, `ramadan_letters`, `gift_letters`
  - `migrations/`: yalnızca daha önce kurulmuş projeye uygulanır; `schema.sql` hep güncel hâlidir. Şemayı değiştiren ikisini birlikte yazar.
  - Tarayıcıdan doğrudan yazma kapalı (yalnızca `users.name/avatar_url/timezone`); tüm yazmalar API'den geçer
  - Trigger'lar: `trg_users_updated_at`, `trg_dreams_count` (`dream_count` sadece DB trigger ile güncellenir — API'de manuel artırma/azaltma yapma!), `trg_dreams_set_reminders`
  - Fonksiyonlar: `fn_calculate_remind_at`, `increment_inspiration_used_count`, `create_household`, `join_household`
  - Tüm tablolarda RLS açık. `subscriptions.iyzico_payment_token` üzerinde unique index var (webhook idempotency).
- **Planlar (`packages/shared/types/user.ts`):**
  - `free` (Tohum): max 3 hayal, 3 aktif niyet, `[0, 1]` ay (0 = bir hafta). **Satış kapalıyken** `limitsFor` herkese `flower` sınırlarını verir; sınırı hep oradan oku
  - `flower` (Çiçek): sınırsız, `[1,3,6,12]` ay, ₺79/ay · ₺699/yıl
  - `oak` (Meşe): sınırsız, `[1,3,6,12]` ay, AI analiz + planı 3 kişiyle paylaşma (henüz uygulanmadı; hane halkından ayrıdır), ₺149/ay · ₺1299/yıl
- **Hane halkı** (`routes/household.ts`, `components/household/`, `/hane`, `/davet/<kod>`):
  - Herkes tek hanede, hanede en fazla 8 kişi; bütün planlarda ücretsiz. Sınırlar `packages/shared/types/household.ts`.
  - Haneye yalnızca paylaşılan hayalin adı ve ağacı gider; mektup ve adım adları sorguya bile girmez.
  - Ortak mektubun sayfaları `opens_on` gününe kadar yalnızca yazanına döner (`readablePages`). Bu kuralı tarayıcıya taşıma.
  - Hane tablolarında RLS politikası bilerek yok: tarayıcı doğrudan okuyamaz.
  - Ayrılma, çıkarılma ve hesap silme `trg_household_member_left` ile toparlanır.
  - `amens` tablosunun birincil anahtarı `id` kalmalı; bileşik anahtar PostgREST'te `dreams → users` ilişkisini belirsizleştirir.
- **Sevdiğine mühürlü mektup** (`routes/gifts.ts`, `components/gifts/`, `/mektup` yazma, `/m/<kod>` okuma):
  - Uygulamayı yayan özellik: alan kişi hesap açmadan okur. Alıcının adresi istenmez, bağlantıyı gönderen kendi yollar; biz alıcıya hiçbir şey göndermeyiz.
  - İçerik günü gelmeden API'den çıkmaz. WhatsApp önizlemesine ad, gün ya da içerik yazılmaz.
  - `/m/` dizine kapalıdır ama `robots.ts` ile engellenmez, yoksa WhatsApp önizlemesi çıkmayabilir.
  - Hesapsız da yazılır; mühürlerken kayda gider, taslak cihazda bekler.
- **Ramazan defteri** (`routes/ramadan.ts`, `components/ramadan/`, `/ramazan`):
  - Kural tek yerde: `packages/shared/types/ramadan.ts`. Tarihler Diyanet listesinden gelir; menüde Ramazan'dan 60 gün önce görünür, bayramdan 14 gün sonra kalkar.
  - Kandil bir günlük yazısıdır (`journal_entries.lantern`), akşam başına tektir. İbadeti saymaz; yazılmayan akşam eksik diye gösterilmez, göldeki hilalde boşluk bırakmaz.
  - Hazırlık (`types/ramadanPrep.ts`, `ramadan_steps`): altı hafta, haftada bir gönül bir beden adımı. Rakamlı hedef, aç kalma önerisi, puan ve "geride kaldın" eklenmez; beden adımının kaynağı sayfada yazar.
  - Üç aylar planı (`types/dayPlan.ts`, `day_plans`): yalnızca niyet edilen gün tutulur, "tuttun mu" sorulmaz ve sayılmaz. Oruç günü önerileri Diyanet ve sahih hadisle sınırlıdır; Recep'e özel fazilet yazılmaz. Önceki akşam `lanternCron` haber verir.
  - Bayram mektubu (`ramadan_letters`) bayram sabahına kadar sahibine bile dönmez.
  - Demo modunda sayfanın altından başka bir gün seçilebilir (`setPreviewDay`).
- **"Bugün nasılsın?" (`types/moods.ts`, `/nasilsin`) ve nefes (`/nefes`):** Seçilen hâl kaydedilmez, adresin # kısmında kalır (KVKK, sağlık verisi). Sözler yalnızca denetlenmiş `seed.sql` kayıtlarından. "Çok zorlanıyorum" ayet değil destek yolu gösterir (112, Alo 183); bu bölüm kaldırılmaz ve numaralar yılda bir denetlenir. Nefeste tutma yoktur, iyileşme vaadi yazılmaz.
- **Telefon bildirimi (`services/push.ts`, `lib/push.ts`):** Web Push, `VAPID_*` boşsa kapalı. `sendPush` hata fırlatmaz ve kayıt işlendikten sonra çağrılır (yeniden denemede çoğalmasın). Yeni hatırlatma eklenince mail gibi buna da eklenir.
- **Cron İşleri (`Europe/Istanbul`):** Vercel'de `apps/web/vercel.json` (saatler UTC) `/api/cron/<iş>` adresini `CRON_SECRET` ile çağırır; ayrı sunucuda node-cron çalışır. Yeni iş ikisine de eklenir.
  - `lanternCron`: `30 20 * * *` (20:30, Ramazan'da, yalnızca ayarlardan açana)
  - `letterCron`: `0 9 * * *` (09:00, günü gelen ortak mektuplar, bayram mektupları ve sevdiğine yazılanlar)
  - `inspirationCron`: `5 0 * * *` (00:05)
  - `intentionCron`: `0 8 * * *` (08:00)
  - `reminderCron`: `0 9 * * *` (09:00)
  - `renewalCron`: `0 10 * * *` (10:00)
  - Graceful shutdown için tüm görevler `stop*Cron()` ile durdurulur.
- **Tasarım: "Hayalhane"** (`apps/web/tailwind.config.ts`)
  - Fikir: göl kıyısında penceresi hep yanan bir ev; hayaller pencereden çıkıp gökte ışık olur.
  - **3B dünya** `components/world/`: `engine/` saf three.js (React bilmez), `World.tsx` onu sayfaya bağlar. Uygulamada tek dünya ve tek tuval vardır; sayfa değişince tuval taşınır, kamera yeni `view`'e uçar. Sahne açılamazsa `public/dunya/<saat>[-dik].webp` görselleri kalır.
  - **Hayal bahçesi** (ürünün farkı): her hayal bir ağaç. Büyüme kuralı tek yerde, `packages/shared/types/growth.ts`: yalnızca tamamlanan adım sayısına bakar, adım eklemek ağacı küçültmez. Çizimi `engine/garden.ts`; `bahce` tüm bahçe, `fidan` tek ağaca yakın bakış. İbadet puana ya da yarışa çevrilmez.
  - 3B yoksa hayal sayfasında `public/dunya/agac-<evre>.webp` görünür. Bahçede en fazla 14 ağaç çizilir, hepsi defterde listelenir.
  - Üst üste binen yapışkan sahne için negatif margin değil grid (`[grid-area:1/1]`) kullan; margin sahneyi alttaki bölüme taşırıyor.
  - Işık `engine/looks.ts` içinde: her saatin gök, pus (`haze`), kümülüs (`puff`), parlama ve renk ayarı (`grade`) orada. Gündüz ferah ve berrak kalmalı; pusu ya da parlamayı artırmak karı yakıyor.
  - Son renk ayarı `engine/grade.ts` (yalnızca büyük ekranda). Suyun kıyıda turkuaza dönmesi `depthMap()` ile. Sahne değişince `public/dunya/*.webp` bekleme görselleri de yeniden üretilmeli.
  - `World` saati `<html data-saat>` olarak yazar; `.perde` ve `.ortu` gündüz buna göre açılır.
  - Mevsim, saat ve ay gerçektir: `useNow`, `lib/seasons.ts`, `lib/moon.ts`. Işık renkleri `engine/looks.ts`, kamera noktaları `createWorld.ts` içindeki `WIDE`/`TALL`.
  - Ağaçlar `public/dunya/*.bin`: @dgreenheck/ez-tree (MIT) ile üretilip sıkıştırıldı. Dokular three.js örneklerinden (MIT); ay yüzeyi NASA kaynaklı.
  - Dünya sayfayı kilitlemeden kurulur: uzun döngüler `breathe()` ile ara verir, `warmUp()` programları arka planda derler ve nesneleri tek tek ekran kartına yükler, `weigh()` kartı tartıp başlangıç düzeyini seçer. Sahneye ağır bir şey eklersen bu düzeni bozma; ilk karede eşzamanlı derleme saniyelerce donma demektir.
  - Kalite `SCALES` düzeyleriyle ayarlanır: 0 tam, 1 hafif yansıma ve yarı ot, sonrası çözünürlük. `pace()` 30 karelik ortancaya bakar, yavaşsa iner, rahatlayınca çıkar. 144 Hz ekranda iki karede bir çizilir.
  - Zemin, su, dağ ve gök `renderOrder` ile en son çizilir (pahalı gölgelendiriciler yalnızca görünen yerde çalışsın).
  - Yapraklar `alphaToCoverage` kullanır. Kar `snowy()` ile yüzeyin pürüzünü örter; gizlenen ot sıfır boylu bırakılmaz, ekran dışına atılır (parlak leke yapıyor).
  - "Bugün nasılsın?" sayfasında her hâlin göğü `moods.ts` içindeki `sky`.
  - Three yalnızca dinamik `import` ile yüklenir; ilk sayfa paketine sokma. Yeni geometri eklerken telefonda `small` dalını da düşün.
  - Renkler: `gece`/`lapis` gök, `ay` sayfa zemini, `kagit` yazı yüzeyi, `murekkep` metin, `lal` yalnızca ana eylem ve mühür, `cini` bağlantı/tamamlanan, `safran` ışık ve gerçekleşen hayal
  - Yazı: `font-display` Rakkas, `font-sans` Alegreya Sans, `font-arapca` Amiri (paketten yüklenir, Google Fonts'a istek yok)
  - Yazılar sol yarıda durur; `.perde` altlarını karartır. `components/scene/` içinde düz çizimler: `Moon` (fotoğraf), `WaxSeal`, `CiniBand`, `StarShape` (3B yokken).
  - E-postalar: ortak `layout.html` + içerik dosyası; ilk satır `<!-- Önizleme: ... -->`. Başlık görseli `public/mail/gece.jpg`. Ayet satış metninde kullanılmaz, olmayan özellik vaat edilmez.
  - Hareket anlam taşır: hayal bırakma, mühürleme, mühür kırma, kaydırınca geçen aylar, suya dokununca halka, mürekkeple yazılan başlık. Süs için kart/hover animasyonu ekleme; `prefers-reduced-motion` her yeni harekette desteklenir.

## Değişmez Kurallar

- Tanıtım kökteki `README.md` dosyasındadır, görselleri `docs/gorseller/` içinde. Yeni özellik eklenince ya da yayına çıkınca güncelle; olmayan özelliği var gibi yazma.
- `supabaseAdmin` üzerinde asla oturum açma; `createAuthClient()` kullan (yoksa admin istemcisi kullanıcının kimliğine geçer).
- "Bugün" için `calendarDate(env.CRON_TIMEZONE)` kullan, `toISOString()` değil.
- `mailService` fonksiyonları başarısızlıkta hata fırlatır; "gönderildi" işareti ancak sonrasında yazılır.
- Hayalin adı e-posta konusunda görünür (Dilara'nın kararı, 28 Aralık 2026); mektubun içeriği konuya, önizlemeye ve kayıtlara yazılmaz.
- Supabase yeni tablolara kendiliğinden yetki vermez: yeni tablo eklerken `schema.sql` 9. bölümüne `GRANT` yaz.
- Ayarlar yalnızca kökteki `.env` dosyasında durur, `next.config.js` oradan yalnızca `NEXT_PUBLIC_` değerlerini alır. Denetim: `npm run kontrol`.
- Uzun yazı alanları `useDraft` kullanır (`lib/draft.ts`): kaydedilmemiş yazı cihazda durur, kaydedince ve çıkışta silinir.
- Erişilebilirlik: yeni sayfa WCAG 2.2 AA'da axe ile hatasız olmalı. Sade görünüm (`lib/simpleView.ts`) 3B'yi kapatır; hiçbir işlev yalnızca 3B'de bulunmaz.
- Web'de API çağrıları yalnızca `lib/api.ts` üzerinden. Yeni uç nokta eklersen `lib/demo.ts`'e de ekle.
- Dini içerik kaynaksız eklenmez: yeni söz `verified = false` başlar, `npm run verify-sources -w packages/database` ile denetlenir. Kandiller hesaplanmaz, Diyanet listesinden girilir (`packages/shared/types/calendar.ts`, liste 2027 sonunda biter).

## Açık İşler

1. Gerçek Supabase projesi, Resend alan adı ve `.env` değerleri (şu an placeholder, uygulama demo modunda).
2. İlham: 72 söz `verified`, 33 söz gizli. Meallerin ve gizli sözlerin ehli tarafından okunması gerekiyor (`docs/VERI.md`).
3. Ödeme: sandbox testi, gerçek alıcı bilgileri, sonra `PAYMENTS_ENABLED`.
4. Yasal metinler taslak.
5. Yapılmayan plan özellikleri: Cuma özeti cron'u, paylaşım kartı, AI analiz, aile paylaşımı.
6. `npm audit`: büyük sürüm yükseltmesi isteyen uyarılar var (iyzipay → request, node-cron, zod).

## Güvenlik Kuralları

- `.env` dosyalarındaki gerçek değerleri asla okuma, commit etme veya çıktıya/dokümantasyona yapıştırma.
- Production'da `placeholder` değerler `env.ts` tarafından reddedilir.
- Loglarda token veya e-posta gibi kişisel verileri (KVKK) maskele.
