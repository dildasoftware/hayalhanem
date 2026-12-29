# HayalHanem API Dokümantasyonu

Base URL: `http://localhost:4000/api`

## Kimlik Doğrulama

API, Supabase Auth JWT token'ları kullanır. Korumalı endpoint'ler için:

```
Authorization: Bearer <supabase_jwt_token>
```

---

## Auth Endpoints

### POST /api/auth/register

Yeni kullanıcı kaydı oluşturur.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "min8chars",
  "name": "Ahmet Yılmaz"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Ahmet Yılmaz",
    "plan": "free"
  },
  "message": "Kayıt başarılı"
}
```

### POST /api/auth/login

Kullanıcı girişi yapar.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "session": {
      "access_token": "...",
      "refresh_token": "..."
    }
  }
}
```

### POST /api/auth/logout

Oturumu sonlandırır. `Authorization` header gerektirir.

### GET /api/auth/me

Mevcut kullanıcı bilgilerini döner. `Authorization` header gerektirir.

---

## Dream Endpoints

### POST /api/dreams

Yeni hayal kaydeder. `Authorization` header gerektirir.

**Request Body:**
```json
{
  "title": "Kendi işimi kurmak",
  "content": "Yazılım alanında kendi startup'ımı kurmak istiyorum...",
  "category": "kariyer",
  "remind_intervals": [1, 3, 6, 12],
  "is_private": true,
  "tags": ["kariyer", "girişimcilik"]
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Kendi işimi kurmak",
    "status": "active",
    "remind_at": ["2025-02-01T...", "2025-04-01T...", ...],
    "next_remind_at": "2025-02-01T..."
  },
  "message": "Hayalin mühürlendi ✨"
}
```

**Plan Limitleri:**
- Satış kapalıyken (`PAYMENTS_ENABLED=false`) herkes sınırsız; açıkken ücretsiz: Maksimum 3 hayal
- Çiçek/Meşe: Sınırsız

### GET /api/dreams

Kullanıcının hayallerini listeler.

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 10)
- `status` — active, fulfilled, abandoned
- `category` — kariyer, aile, saglik, maddi, manevi, egitim, diger

### GET /api/dreams/:id

Tek hayal detayını hatırlatma geçmişi (`reminders`) ve adımlarıyla (`steps`) birlikte döner.

Hayal yanıtlarının tümünde `steps_total` ve `steps_done` sayıları bulunur.

### POST /api/dreams/:id/steps

Hayale adım ekler: `{ "title": "Pasaport başvurusu yap" }`. Hayal başına en fazla 12 adım; yalnızca aktif hayallere eklenir.

### PATCH /api/dreams/:id/steps/:stepId

`{ "done": true }` adımı tamamlar, `false` geri alır. `title` ile adı değişir.

### DELETE /api/dreams/:id/steps/:stepId

Adımı siler.

### PUT /api/dreams/:id/fulfill

Hayali "gerçekleşti" olarak işaretler.

**Request Body:**
```json
{
  "response": "yes",
  "note": "Alhamdulillah, gerçekleşti!"
}
```

### DELETE /api/dreams/:id

Hayali siler.

---

## Inspiration Endpoints

### GET /api/inspirations

Günün ilham metnini döner.

### GET /api/inspirations/random

Rastgele ilham metni döner.

### POST /api/inspirations

Admin: Yeni ilham ekler.

---

## Subscription Endpoints

### POST /api/subscribe

Iyzico checkout oluşturur.

**Request Body:**
```json
{
  "plan": "flower",
  "billing_cycle": "monthly"
}
```

### GET /api/subscribe/status

Abonelik durumunu döner.

### POST /api/subscribe/cancel

Aboneliği iptal eder.

---

## Webhook Endpoints

### POST /api/webhooks/iyzico

Iyzico ödeme bildirimlerini işler. Iyzico tarafından çağrılır.

---

## Admin Endpoints

Admin yetkilendirmesi gerektirir.

### GET /api/admin/users

Tüm kullanıcıları listeler.

### GET /api/admin/stats

Platform istatistiklerini döner.

---

## Hata Kodları

| Kod | Anlamı                    |
|-----|--------------------------|
| 400 | Geçersiz istek           |
| 401 | Yetkilendirme gerekli    |
| 403 | Yetkisiz erişim          |
| 404 | Kaynak bulunamadı        |
| 409 | Çakışma (duplicate)      |
| 429 | Çok fazla istek          |
| 500 | Sunucu hatası            |

## Rate Limiting

- Genel: 100 istek/dakika/IP
- Auth: 10 istek/dakika/IP
- Webhook: Sınırsız (Iyzico IP'leri)

---

## Niyetler (Bearer)

| Metot | Yol | Açıklama |
|---|---|---|
| GET | `/api/intentions` | Niyetler + `due_today`, `done_today`, `streak` |
| POST | `/api/intentions` | `{ title, schedule, weekday?, month_day?, note?, email_prompt? }`; `schedule`: `daily`, `weekly`, `monthly`, `holy_days` |
| PATCH | `/api/intentions/:id` | `{ title?, note?, is_active?, email_prompt? }` |
| DELETE | `/api/intentions/:id` | Siler, günlük yazıları kalır |

## Günlük (Bearer)

| Metot | Yol | Açıklama |
|---|---|---|
| GET | `/api/journal?page=&limit=` | Yeniden eskiye |
| POST | `/api/journal` | `{ content, intention_id?, entry_date? }`; niyet başına günde bir (409) |
| PUT | `/api/journal/:id` | `{ content }` |
| DELETE | `/api/journal/:id` | |

## Hesap (Bearer)

| Metot | Yol | Açıklama |
|---|---|---|
| GET | `/api/auth/export` | Kullanıcının tüm verisi |
| DELETE | `/api/auth/account` | `{ password }`; kalıcı silme |

## iyzico

| Metot | Yol | Açıklama |
|---|---|---|
| POST | `/api/webhooks/iyzico/callback` | Tarayıcı dönüşü, `/abonelik?odeme=...` adresine yönlendirir |
| POST | `/api/webhooks/iyzico` | Sunucu bildirimi, V3 imzası zorunlu |

## Hane halkı

Önizleme dışındaki uçlar giriş ister. Kurallar: herkes tek hanede olabilir, hanede en fazla 8 kişi, en fazla 5 bekleyen mektup.

| Uç | Açıklama |
|---|---|
| `GET /api/household/invite/:code` | Girişsiz davet önizlemesi: hane adı, kuran kişi, kişi sayısı |
| `GET /api/household` | Hanem: üyeler, paylaşılan hayaller, mektuplar. Hane yoksa `data: null` |
| `POST /api/household` | Hane kurar: `{ "name": "Yıldız hanesi" }` |
| `PATCH /api/household` | Adını değiştirir (haneyi kuran) |
| `POST /api/household/invite` | 7 günlük yeni bağlantı, eskisi geçersiz olur (haneyi kuran) |
| `DELETE /api/household/invite` | Bağlantıyı kapatır (haneyi kuran) |
| `POST /api/household/join` | `{ "code": "..." }` ile katılır |
| `DELETE /api/household/members/:userId` | Ayrılır ya da (haneyi kuran) birini çıkarır |
| `PUT /api/household/dreams/:id/share` | `{ "shared": true }` kendi hayalini paylaşır |
| `POST /api/household/dreams/:id/amen` | Paylaşılan hayale âmin der, tekrarı etkisizdir |
| `POST /api/household/letters` | `{ "title": "...", "opens_on": "2027-03-09" }` ortak mektup başlatır |
| `GET /api/household/letters/:id` | Mektup. Açılış gününe kadar `pages` yalnızca kendi sayfanı içerir |
| `PUT` / `DELETE /api/household/letters/:id/page` | Kendi sayfanı yazar ya da siler |
| `DELETE /api/household/letters/:id` | Başlatan kişi, başkası yazmadıysa kaldırır |

## Ramazan defteri

Hepsi giriş ister. Hangi Ramazan olduğuna sunucu, Diyanet listesine bakarak karar verir (`packages/shared/types/ramadan.ts`).

| Uç | Açıklama |
|---|---|
| `GET /api/ramadan` | `lanterns`: yazılan akşamlar. `letter`: bayram mektubu; `content` bayram sabahına kadar `null` |
| `PUT /api/ramadan/lantern/:date` | `{ "content": "..." }` o akşamın cümlesi. Gelecek güne yazılamaz |
| `PUT` / `DELETE /api/ramadan/letter` | Bayram mektubunu yazar (varsa yerine geçer) ya da siler. Bayramdan sonra kapalı |

## Hesap bağlantıları

`POST /api/auth/link` `{ "email", "purpose": "confirm" | "reset", "next"? }`: doğrulama ya da şifre yenileme maili gönderir. Hesap olsa da olmasa da aynı yanıtı verir, aynı adrese dakikada en fazla bir mail gider. `POST /api/auth/register` yanıtındaki `needsConfirmation` doğrulama beklenip beklenmediğini söyler.

## Sevdiğine mühürlü mektup

| Uç | Açıklama |
|---|---|
| `GET /api/gifts` | Yazdığı mektuplar, `opened_at` ile |
| `POST /api/gifts` | `{ to_name, from_name, content, opens_on }`. Bugün ile 10 yıl sonrası arası |
| `DELETE /api/gifts/:id` | Geri alır, bağlantı artık açılmaz |
| `GET /api/gifts/open/:code` | Girişsiz. Zarf; `content` günü gelene kadar `null` |
| `POST /api/gifts/open/:code` | Girişsiz. Mühür kırıldı; yalnızca ilkinde gönderene mail gider |
| `GET /api/gifts/open/:code/takvim.ics` | Girişsiz. Açılış gününü takvime ekler |
