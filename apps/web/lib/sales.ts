import { isDemoMode } from './supabase';

/** Ücretli planlar satışta mı? Değilken herkes geniş sınırları kullanır (limitsFor). */
export const SALES_OPEN =
  process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === 'true' && !isDemoMode;
