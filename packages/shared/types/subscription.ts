import { PlanType, SubscriptionStatus, BillingCycle } from './user';

/** Subscription record from database */
export interface Subscription {
  id: string;
  user_id: string;
  plan: Exclude<PlanType, 'free'>;
  status: SubscriptionStatus;
  iyzico_subscription_reference_code: string | null;
  iyzico_customer_reference_code: string | null;
  amount: number;
  currency: string;
  billing_cycle: BillingCycle;
  start_date: string;
  end_date: string | null;
  cancelled_at: string | null;
  created_at: string;
}

/** Reminder record from database */
export interface Reminder {
  id: string;
  dream_id: string;
  user_id: string;
  scheduled_at: string;
  sent_at: string | null;
  month_number: number;
  response: 'yes' | 'partial' | 'no' | 'no_response' | null;
  responded_at: string | null;
  note: string | null;
  created_at: string;
}

/** API response wrapper */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/** Paginated response */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Dashboard statistics */
export interface DashboardStats {
  totalDreams: number;
  activeDreams: number;
  fulfilledDreams: number;
  abandonedDreams: number;
  fulfilledRate: number;
  nextReminder: string | null;
  streakDays: number;
}

/** Admin platform statistics */
export interface PlatformStats {
  totalUsers: number;
  activeUsers: number;
  totalDreams: number;
  fulfilledDreams: number;
  paidSubscribers: number;
  monthlyRevenue: number;
  topCategories: Array<{ category: string; count: number }>;
}
