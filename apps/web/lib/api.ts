/**
 * @module lib/api
 * Frontend API istemcisi — Express API ile iletişim.
 *
 * Düzeltmeler:
 * - ✅ getSupabaseClient() import'u düzeltildi (supabase.ts'de artık var)
 * - ✅ /inspirations/daily → /inspirations (route eşleşmesi düzeltildi)
 * - ✅ Default API URL port'u 4000 olarak düzeltildi (3001 → 4000)
 * - ✅ /auth/profile PUT route'u için updateProfile() düzeltildi
 * - ✅ /dreams/stats GET route'u getDashboardStats() düzeltildi
 *
 * SRP: Bu modül yalnızca API çağrısı sorumluluğunu üstlenir.
 */

import { getSupabaseClient } from './supabase';
import type {
  Dream,
  CreateDreamInput,
  FulfillDreamInput,
  DashboardStats,
  Inspiration,
  DailyInspiration,
  ApiResponse,
  PaginatedResponse,
  User,
  RegisterInput,
  BillingCycle,
  PlanType,
} from '@hayalhanem/shared';

// ✅ DÜZELTİLDİ: Default port 4000 (env tanımıyla eşleşiyor)
const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

// ─── Fetch Wrapper ────────────────────────────────────────────────────────────

/**
 * Auth başlığını otomatik olarak ekleyen fetch wrapper.
 * Demo modunda Bearer token 'demo_token_123' olarak gönderilir.
 *
 * @param endpoint - API endpoint'i (API_BASE'e göreceli)
 * @param options  - Fetch seçenekleri
 */
async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const supabase = getSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message =
      (errorBody as { error?: string }).error ??
      `API hatası: ${response.status} ${response.statusText}`;
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

// ─── Dream API ────────────────────────────────────────────────────────────────

/**
 * Giriş yapmış kullanıcının hayallerini sayfalanmış şekilde çeker.
 */
export async function getDreams(
  page = 1,
  limit = 10,
  status?: string,
): Promise<PaginatedResponse<Dream>> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (status) params.set('status', status);
  return fetchApi<PaginatedResponse<Dream>>(`/dreams?${params.toString()}`);
}

/**
 * ID'ye göre tek bir hayal çeker.
 */
export async function getDreamById(id: string): Promise<ApiResponse<Dream>> {
  return fetchApi<ApiResponse<Dream>>(`/dreams/${id}`);
}

/**
 * Yeni hayal oluşturur.
 */
export async function createDream(
  input: CreateDreamInput,
): Promise<ApiResponse<Dream>> {
  return fetchApi<ApiResponse<Dream>>('/dreams', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/**
 * Hayal yanıtını kaydeder (gerçekleştirme veya hatırlatma yanıtı).
 */
export async function fulfillDream(
  dreamId: string,
  input: FulfillDreamInput,
): Promise<ApiResponse<Dream>> {
  return fetchApi<ApiResponse<Dream>>(`/dreams/${dreamId}/fulfill`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

/**
 * Hayali siler (soft delete — status 'abandoned' olur).
 */
export async function deleteDream(
  dreamId: string,
): Promise<ApiResponse<void>> {
  return fetchApi<ApiResponse<void>>(`/dreams/${dreamId}`, {
    method: 'DELETE',
  });
}

// ─── Dashboard API ────────────────────────────────────────────────────────────

/**
 * Giriş yapmış kullanıcının dashboard istatistiklerini çeker.
 *
 * ✅ DÜZELTİLDİ: /dashboard/stats → /dreams/stats
 * (Backend endpoint GET /api/dreams/stats olarak tanımlı)
 */
export async function getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
  return fetchApi<ApiResponse<DashboardStats>>('/dreams/stats');
}

// ─── Inspiration API ──────────────────────────────────────────────────────────

/**
 * Günün ilham sözünü çeker.
 *
 * ✅ DÜZELTİLDİ: /inspirations/daily → /inspirations
 * (Backend endpoint GET /api/inspirations olarak tanımlı)
 */
export async function getDailyInspiration(): Promise<
  ApiResponse<DailyInspiration>
> {
  return fetchApi<ApiResponse<DailyInspiration>>('/inspirations');
}

/**
 * Rastgele ilham sözleri çeker.
 */
export async function getRandomInspirations(
  count = 5,
): Promise<ApiResponse<Inspiration[]>> {
  return fetchApi<ApiResponse<Inspiration[]>>(
    `/inspirations/random?count=${count}`,
  );
}

// ─── Auth API ─────────────────────────────────────────────────────────────────

/**
 * Yeni hesap oluşturur (auth kaydı + profil satırı tek işlemde, backend'de).
 * Oturum açmaz; ardından supabase.auth.signInWithPassword çağrılmalıdır.
 */
export async function registerUser(input: RegisterInput): Promise<ApiResponse> {
  return fetchApi<ApiResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

// ─── Subscription API ─────────────────────────────────────────────────────────

/** Seçilen plan için iyzico ödeme formunu başlatır. */
export async function createCheckout(
  plan: PlanType,
  billingCycle: BillingCycle,
): Promise<ApiResponse<{ checkoutFormContent: string; token: string }>> {
  return fetchApi('/subscribe', {
    method: 'POST',
    body: JSON.stringify({ plan, billing_cycle: billingCycle }),
  });
}

// ─── User / Profile API ───────────────────────────────────────────────────────

/**
 * Giriş yapmış kullanıcının profilini çeker.
 */
export async function getCurrentUser(): Promise<ApiResponse<User>> {
  return fetchApi<ApiResponse<User>>('/auth/me');
}

/**
 * Kullanıcı profilini günceller.
 *
 * ✅ DÜZELTİLDİ: PUT /auth/profile — backend'de artık bu route tanımlı.
 */
export async function updateProfile(
  data: Partial<Pick<User, 'name' | 'avatar_url' | 'timezone'>>,
): Promise<ApiResponse<User>> {
  return fetchApi<ApiResponse<User>>('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}
