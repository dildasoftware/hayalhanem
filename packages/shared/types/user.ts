/** Subscription plan tiers */
export type PlanType = 'free' | 'flower' | 'oak';

/** Subscription status */
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | 'trial';

/** Billing cycle */
export type BillingCycle = 'monthly' | 'yearly';

/** User record from database */
export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  plan: PlanType;
  plan_expires_at: string | null;
  dream_count: number;
  timezone: string;
  /** Hatırlatma ve niyet e-postaları gönderilsin mi */
  email_reminders: boolean;
  /** Ramazan akşamı hatırlatması; varsayılan kapalı */
  ramadan_reminder: boolean;
  created_at: string;
  updated_at: string | null;
}

/** Public user profile (safe to expose) */
export interface UserProfile {
  id: string;
  name: string;
  avatar_url: string | null;
  plan: PlanType;
  dream_count: number;
  created_at: string;
}

/** Auth registration input */
export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  /** Doğrulamadan sonra dönülecek site içi adres */
  next?: string;
}

/** Auth login input */
export interface LoginInput {
  email: string;
  password: string;
}

/** Plan limits configuration */
export const PLAN_LIMITS: Record<PlanType, {
  maxDreams: number;
  /** Aynı anda aktif olabilecek tekrarlayan niyet sayısı */
  maxIntentions: number;
  /** Ay olarak; 0 = bir hafta */
  reminderIntervals: number[];
  weeklyEmail: boolean;
  shareCard: boolean;
  aiAnalysis: boolean;
  familySharing: number;
  adFree: boolean;
}> = {
  free: {
    maxDreams: 3,
    maxIntentions: 3,
    reminderIntervals: [0, 1],
    weeklyEmail: false,
    shareCard: false,
    aiAnalysis: false,
    familySharing: 0,
    adFree: false,
  },
  flower: {
    maxDreams: Infinity,
    maxIntentions: Infinity,
    reminderIntervals: [0, 1, 3, 6, 12],
    weeklyEmail: true,
    shareCard: true,
    aiAnalysis: false,
    familySharing: 0,
    adFree: true,
  },
  oak: {
    maxDreams: Infinity,
    maxIntentions: Infinity,
    reminderIntervals: [0, 1, 3, 6, 12],
    weeklyEmail: true,
    shareCard: true,
    aiAnalysis: true,
    familySharing: 3,
    adFree: true,
  },
};

/**
 * Geçerli sınırlar. Ücretli planlar satışta değilken alınamayan bir şeyle kimse
 * kısıtlanmaz: herkes en geniş hayal, niyet ve süre haklarını kullanır.
 */
export const limitsFor = (plan: PlanType, salesOpen: boolean) =>
  PLAN_LIMITS[salesOpen || plan === 'oak' ? plan : 'flower'];

/** Pricing configuration (TRY) */
export const PLAN_PRICING: Record<Exclude<PlanType, 'free'>, {
  monthly: number;
  yearly: number;
  name: string;
  nameTr: string;
}> = {
  flower: {
    monthly: 79,
    yearly: 699,
    name: 'Flower',
    nameTr: 'Çiçek',
  },
  oak: {
    monthly: 149,
    yearly: 1299,
    name: 'Oak',
    nameTr: 'Meşe',
  },
};
