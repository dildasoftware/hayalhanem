/**
 * @module lib/api
 * Express API istemcisi. Tüm istekler fetchApi'den geçer; demo modunda
 * ağ yerine lib/demo yanıt verir.
 */

import { demoApi } from './demo';
import { isDemoMode, supabase } from './supabase';
import type {
  Dream,
  DreamStep,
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
  Reminder,
  Intention,
  IntentionWithProgress,
  CreateIntentionInput,
  UpdateIntentionInput,
  JournalEntry,
  RamadanBook,
  PlanKind,
  CreateGiftInput,
  GiftLetter,
  GiftView,
  CreateJournalEntryInput,
  Household,
  HouseholdLetterDetail,
  InvitePreview,
} from '@hayalhanem/shared';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api';

// ─── Fetch Wrapper ────────────────────────────────────────────────────────────

/**
 * Auth başlığını otomatik olarak ekleyen fetch wrapper.
 *
 * @param endpoint - API endpoint'i (API_BASE'e göreceli)
 * @param options  - Fetch seçenekleri
 */
export async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  if (isDemoMode) return demoApi(endpoint, options) as Promise<T>;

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

  if (response.status === 401 && session) {
    // Oturum başka yerden kapatılmış ya da süresi dolmuş: girişten sonra aynı yere dönülür
    const { error } = await supabase.auth.refreshSession();
    if (error) {
      const back = window.location.pathname + window.location.search;
      window.location.assign(`/giris?devam=${encodeURIComponent(back)}`);
      throw new Error('Oturumun kapanmış. Yeniden giriş yapman gerekiyor.');
    }
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message =
      (errorBody as { error?: string }).error ??
      'Şu an yanıt alamadık. Birazdan tekrar dene.';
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

/** Hayal, adımları, hatırlatma geçmişi ve hane halkından âmin diyenler */
export type DreamDetail = Dream & {
  reminders: Reminder[];
  steps: DreamStep[];
  amens: string[];
};

/**
 * ID'ye göre tek bir hayal çeker.
 */
export async function getDreamById(id: string): Promise<ApiResponse<DreamDetail>> {
  return fetchApi<ApiResponse<DreamDetail>>(`/dreams/${id}`);
}

/**
 * Yeni hayal oluşturur.
 */
export async function createDream(input: CreateDreamInput): Promise<ApiResponse<Dream>> {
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
export async function deleteDream(dreamId: string): Promise<ApiResponse<void>> {
  return fetchApi<ApiResponse<void>>(`/dreams/${dreamId}`, {
    method: 'DELETE',
  });
}

// ─── Adımlar ──────────────────────────────────────────────────────────────────

export async function addStep(
  dreamId: string,
  title: string,
): Promise<ApiResponse<DreamStep>> {
  return fetchApi(`/dreams/${dreamId}/steps`, {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
}

export async function setStepDone(
  dreamId: string,
  stepId: string,
  done: boolean,
): Promise<ApiResponse<DreamStep>> {
  return fetchApi(`/dreams/${dreamId}/steps/${stepId}`, {
    method: 'PATCH',
    body: JSON.stringify({ done }),
  });
}

export async function deleteStep(dreamId: string, stepId: string): Promise<ApiResponse> {
  return fetchApi(`/dreams/${dreamId}/steps/${stepId}`, { method: 'DELETE' });
}

// ─── Dashboard API ────────────────────────────────────────────────────────────

/**
 * Giriş yapmış kullanıcının dashboard istatistiklerini çeker.
 */
export async function getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
  return fetchApi<ApiResponse<DashboardStats>>('/dreams/stats');
}

// ─── Inspiration API ──────────────────────────────────────────────────────────

/**
 * Günün ilham sözünü çeker.
 */
export async function getDailyInspiration(): Promise<ApiResponse<DailyInspiration>> {
  return fetchApi<ApiResponse<DailyInspiration>>('/inspirations');
}

/** Rastgele bir ilham sözü çeker. */
export async function getRandomInspiration(): Promise<ApiResponse<Inspiration>> {
  return fetchApi('/inspirations/random');
}

// ─── Niyet & Günlük API ───────────────────────────────────────────────────────

export async function getIntentions(): Promise<ApiResponse<IntentionWithProgress[]>> {
  return fetchApi('/intentions');
}

export async function createIntention(
  input: CreateIntentionInput,
): Promise<ApiResponse<Intention>> {
  return fetchApi('/intentions', { method: 'POST', body: JSON.stringify(input) });
}

export async function updateIntention(
  id: string,
  input: UpdateIntentionInput,
): Promise<ApiResponse<Intention>> {
  return fetchApi(`/intentions/${id}`, { method: 'PATCH', body: JSON.stringify(input) });
}

export async function deleteIntention(id: string): Promise<ApiResponse> {
  return fetchApi(`/intentions/${id}`, { method: 'DELETE' });
}

export async function getJournal(
  page = 1,
  limit = 10,
): Promise<PaginatedResponse<JournalEntry>> {
  return fetchApi(`/journal?page=${page}&limit=${limit}`);
}

export async function createJournalEntry(
  input: CreateJournalEntryInput,
): Promise<ApiResponse<JournalEntry>> {
  return fetchApi('/journal', { method: 'POST', body: JSON.stringify(input) });
}

export async function updateJournalEntry(
  id: string,
  content: string,
): Promise<ApiResponse<JournalEntry>> {
  return fetchApi(`/journal/${id}`, { method: 'PUT', body: JSON.stringify({ content }) });
}

export async function deleteJournalEntry(id: string): Promise<ApiResponse> {
  return fetchApi(`/journal/${id}`, { method: 'DELETE' });
}

// ─── Ramazan defteri ──────────────────────────────────────────────────────────

export async function getRamadanBook(): Promise<ApiResponse<RamadanBook>> {
  return fetchApi('/ramadan');
}

/** O akşamın cümlesi; yazılmışsa değiştirir */
export async function saveLantern(date: string, content: string): Promise<ApiResponse> {
  return fetchApi(`/ramadan/lantern/${date}`, {
    method: 'PUT',
    body: JSON.stringify({ content }),
  });
}

export async function saveRamadanLetter(content: string): Promise<ApiResponse> {
  return fetchApi('/ramadan/letter', {
    method: 'PUT',
    body: JSON.stringify({ content }),
  });
}

export async function deleteRamadanLetter(): Promise<ApiResponse> {
  return fetchApi('/ramadan/letter', { method: 'DELETE' });
}

/** Ramazan'a hazırlık adımını işaretler ya da geri alır */
export async function setPrepStep(step: string, done: boolean): Promise<ApiResponse> {
  return fetchApi(`/ramadan/prep/${step}`, { method: done ? 'PUT' : 'DELETE' });
}

/** Üç aylar planında günleri işaretler ya da boşaltır */
export async function setDayPlan(
  kind: PlanKind,
  dates: string[],
  on: boolean,
): Promise<ApiResponse> {
  return fetchApi('/ramadan/plan', {
    method: 'PUT',
    body: JSON.stringify({ kind, dates, on }),
  });
}

// ─── Sevdiğine mektup ─────────────────────────────────────────────────────────

export async function getGifts(): Promise<ApiResponse<GiftLetter[]>> {
  return fetchApi('/gifts');
}

export async function createGift(
  input: CreateGiftInput,
): Promise<ApiResponse<GiftLetter>> {
  return fetchApi('/gifts', { method: 'POST', body: JSON.stringify(input) });
}

/** Mektubu geri alır; bağlantı artık açılmaz */
export async function deleteGift(id: string): Promise<ApiResponse> {
  return fetchApi(`/gifts/${id}`, { method: 'DELETE' });
}

/** Bağlantıyla gelen zarf; giriş istemez */
export async function getGiftByCode(code: string): Promise<ApiResponse<GiftView>> {
  return fetchApi(`/gifts/open/${encodeURIComponent(code)}`);
}

export async function markGiftOpened(code: string): Promise<ApiResponse> {
  return fetchApi(`/gifts/open/${encodeURIComponent(code)}`, { method: 'POST' });
}

export const giftCalendarUrl = (code: string): string =>
  `${API_BASE}/gifts/open/${encodeURIComponent(code)}/takvim.ics`;

// ─── Hane halkı ───────────────────────────────────────────────────────────────

/** Kullanıcının hanesi; hanesi yoksa data null döner */
export async function getHousehold(): Promise<ApiResponse<Household | null>> {
  return fetchApi('/household');
}

export async function createHousehold(name: string): Promise<ApiResponse> {
  return fetchApi('/household', { method: 'POST', body: JSON.stringify({ name }) });
}

export async function renameHousehold(name: string): Promise<ApiResponse> {
  return fetchApi('/household', { method: 'PATCH', body: JSON.stringify({ name }) });
}

/** Yeni davet bağlantısı; öncekini geçersiz kılar */
export async function createInvite(): Promise<
  ApiResponse<{ code: string; expires_at: string }>
> {
  return fetchApi('/household/invite', { method: 'POST' });
}

export async function closeInvite(): Promise<ApiResponse> {
  return fetchApi('/household/invite', { method: 'DELETE' });
}

export async function getInvite(code: string): Promise<ApiResponse<InvitePreview>> {
  return fetchApi(`/household/invite/${encodeURIComponent(code)}`);
}

export async function joinHousehold(code: string): Promise<ApiResponse> {
  return fetchApi('/household/join', { method: 'POST', body: JSON.stringify({ code }) });
}

/** Kendi id'nle çağrılırsa haneden ayrılırsın */
export async function removeMember(userId: string): Promise<ApiResponse> {
  return fetchApi(`/household/members/${userId}`, { method: 'DELETE' });
}

export async function shareDream(dreamId: string, shared: boolean): Promise<ApiResponse> {
  return fetchApi(`/household/dreams/${dreamId}/share`, {
    method: 'PUT',
    body: JSON.stringify({ shared }),
  });
}

export async function sayAmen(dreamId: string): Promise<ApiResponse> {
  return fetchApi(`/household/dreams/${dreamId}/amen`, { method: 'POST' });
}

export async function createLetter(
  title: string,
  opens_on: string,
): Promise<ApiResponse<{ id: string }>> {
  return fetchApi('/household/letters', {
    method: 'POST',
    body: JSON.stringify({ title, opens_on }),
  });
}

export async function getLetter(id: string): Promise<ApiResponse<HouseholdLetterDetail>> {
  return fetchApi(`/household/letters/${id}`);
}

export async function deleteLetter(id: string): Promise<ApiResponse> {
  return fetchApi(`/household/letters/${id}`, { method: 'DELETE' });
}

export async function savePage(id: string, content: string): Promise<ApiResponse> {
  return fetchApi(`/household/letters/${id}/page`, {
    method: 'PUT',
    body: JSON.stringify({ content }),
  });
}

export async function deletePage(id: string): Promise<ApiResponse> {
  return fetchApi(`/household/letters/${id}/page`, { method: 'DELETE' });
}

// ─── Auth API ─────────────────────────────────────────────────────────────────

/**
 * Yeni hesap oluşturur (auth kaydı + profil satırı tek işlemde, backend'de).
 * Oturum açmaz; ardından supabase.auth.signInWithPassword çağrılmalıdır.
 */
export async function registerUser(
  input: RegisterInput,
): Promise<ApiResponse<{ needsConfirmation: boolean }>> {
  return fetchApi('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/** Doğrulama ya da şifre yenileme bağlantısı ister. Hesap yoksa da başarılı döner. */
export async function requestAccountLink(
  email: string,
  purpose: 'confirm' | 'reset',
  next?: string,
): Promise<ApiResponse> {
  return fetchApi('/auth/link', {
    method: 'POST',
    body: JSON.stringify({ email, purpose, next }),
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
 */
export async function updateProfile(
  data: Partial<
    Pick<
      User,
      'name' | 'avatar_url' | 'timezone' | 'email_reminders' | 'ramadan_reminder'
    >
  >,
): Promise<ApiResponse<User>> {
  return fetchApi<ApiResponse<User>>('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

/** Kullanıcının tüm verisini getirir (KVKK veri taşınabilirliği). */
export async function exportMyData(): Promise<ApiResponse> {
  return fetchApi('/auth/export');
}

/** Hesabı ve tüm veriyi kalıcı olarak siler. */
export async function deleteAccount(password: string): Promise<ApiResponse> {
  return fetchApi('/auth/account', {
    method: 'DELETE',
    body: JSON.stringify({ password }),
  });
}
