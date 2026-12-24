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
- Ücretsiz: Maksimum 3 hayal
- Çiçek/Meşe: Sınırsız

### GET /api/dreams

Kullanıcının hayallerini listeler.

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 10)
- `status` — active, fulfilled, abandoned
- `category` — kariyer, aile, saglik, maddi, manevi, egitim, diger

### GET /api/dreams/:id

Tek hayal detayını hatırlatma geçmişiyle birlikte döner.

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
  "billingCycle": "monthly"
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
