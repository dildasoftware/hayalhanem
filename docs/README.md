# 🌙 HayalHanem

**Hayallerini Gökyüzüne Bırak** — İslami içerikli hayal zaman kapsülü platformu.

HayalHanem, kullanıcıların hayallerini, dualarını ve isteklerini yazıp mühürlediği, belirli süre sonra mail hatırlatması alan, umut dolu bir SaaS platformudur.

---

## ✨ Özellikler

- 🌟 **Hayal Yazma & Mühürleme** — Hayallerini yaz, zaman kapsülüne koy
- ⏰ **Akıllı Hatırlatma** — 1/3/6/12 ay sonra "Hayalin gerçekleşti mi?" maili
- 📖 **İslami İlham** — Günlük ayet, hadis ve alim sözleri
- 📊 **Dashboard** — Hayallerini takip et, istatistiklerini gör
- 🎉 **Kutlama** — Hayal gerçekleştiğinde özel kutlama animasyonu
- 📱 **PWA** — Offline hayal yazabilme
- 💳 **Abonelik** — Iyzico ile Türk kartıyla ödeme

## 🏗️ Mimari

```
Monorepo (npm workspaces)
├── apps/web    → Next.js 14 (App Router)
├── apps/api    → Express + TypeScript
├── packages/
│   ├── database → PostgreSQL schemas
│   └── shared   → Shared TypeScript types
```

## 🛠️ Teknolojiler

| Katman     | Teknoloji                          |
|------------|-----------------------------------|
| Frontend   | Next.js 14, TailwindCSS, Framer Motion |
| Backend    | Node.js 20, Express, TypeScript   |
| Database   | Supabase (PostgreSQL)             |
| Auth       | Supabase Auth                     |
| Email      | Resend.com                        |
| Ödeme      | Iyzico                            |
| Zamanlama  | node-cron                         |

## 🚀 Başlangıç

### Gereksinimler

- Node.js 20+
- npm 9+
- Supabase hesabı
- Resend.com hesabı
- Iyzico sandbox hesabı

### Kurulum

```bash
# 1. Repoyu klonla
git clone https://github.com/your-username/hayalhanem.git
cd hayalhanem

# 2. Bağımlılıkları kur
npm install

# 3. Environment değişkenlerini ayarla
cp .env.example .env
# .env dosyasını düzenle

# 4. Veritabanını hazırla
# Supabase SQL Editor'de schema.sql ve seed.sql çalıştır

# 5. Geliştirme sunucularını başlat
npm run dev:web   # Frontend → http://localhost:3000
npm run dev:api   # Backend  → http://localhost:4000
```

### Docker ile

```bash
docker-compose up -d
```

## 📁 Proje Yapısı

```
hayalhanem/
├── apps/
│   ├── web/                    ← Next.js frontend
│   │   ├── app/                ← App Router sayfaları
│   │   ├── components/         ← React bileşenleri
│   │   ├── hooks/              ← Custom hooks
│   │   └── lib/                ← Yardımcı kütüphaneler
│   └── api/                    ← Express backend
│       ├── src/routes/         ← API endpoint'leri
│       ├── src/services/       ← İş mantığı
│       └── src/middleware/     ← Auth, rate limit
├── packages/
│   ├── database/               ← SQL şemaları
│   └── shared/                 ← Paylaşılan tipler
└── docs/                       ← Dokümantasyon
```

## 💰 Abonelik Planları

| Plan   | Fiyat              | Özellikler                           |
|--------|--------------------|------------------------------------- |
| Tohum  | Ücretsiz           | 3 hayal, 1 ay hatırlatma             |
| Çiçek  | ₺79/ay · ₺699/yıl  | Sınırsız, 1/3/6/12 ay, haftalık mail |
| Meşe   | ₺149/ay · ₺1299/yıl | AI analiz, aile paylaşımı, PDF rapor |

## 📋 API Dokümantasyonu

Detaylı API dokümantasyonu için: [docs/API.md](docs/API.md)

## 🧪 Test

```bash
# Birim testleri
npm run test

# E2E testleri
npm run test:e2e
```

## 🚢 Deployment

- **Frontend**: Vercel
- **Backend**: Railway
- **Database**: Supabase (managed)

Detaylı deployment kılavuzu: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

## 📄 Lisans

MIT License — Detaylar için [LICENSE](LICENSE) dosyasına bakın.

---

<p align="center">
  <em>Made with ❤️ and dua</em>
</p>
