/**
 * @module @hayalhanem/shared
 * Shared type definitions for the HayalHanem platform.
 * Used by both the frontend (Next.js) and backend (Express) applications.
 */

export type {
  DreamCategory,
  DreamStatus,
  ReminderResponse,
  Dream,
  CreateDreamInput,
  FulfillDreamInput,
} from './dream';

export {
  DREAM_CATEGORY_LABELS,
  DREAM_STATUS_LABELS,
} from './dream';

export type {
  PlanType,
  SubscriptionStatus,
  BillingCycle,
  User,
  UserProfile,
  RegisterInput,
  LoginInput,
} from './user';

export {
  PLAN_LIMITS,
  limitsFor,
  PLAN_PRICING,
} from './user';

export type {
  InspirationSourceType,
  InspirationCategory,
  Inspiration,
  DailyInspiration,
} from './inspiration';

export {
  INSPIRATION_CATEGORY_LABELS,
  INSPIRATION_SOURCE_LABELS,
} from './inspiration';

export type {
  Subscription,
  Reminder,
  ApiResponse,
  PaginatedResponse,
  DashboardStats,
  PlatformStats,
} from './subscription';

export * from './calendar';
export * from './journal';
export * from './growth';
export * from './household';
export * from './ramadan';
export * from './ramadanPrep';
export * from './dayPlan';
export * from './moods';
export * from './gift';
