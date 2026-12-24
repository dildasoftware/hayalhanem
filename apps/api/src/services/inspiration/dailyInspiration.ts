/**
 * @module services/inspiration/dailyInspiration
 * Günün ilhamını seçen tek yer. Hem cron hem GET /inspirations bunu kullanır.
 */

import { supabaseAdmin } from '../../middleware/auth';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import { calendarDate } from '../../utils/date';
import type { DailyInspiration } from '@hayalhanem/shared';

const SELECT = '*, inspiration:inspirations(*)';
const UNIQUE_VIOLATION = '23505';

async function findByDate(date: string): Promise<DailyInspiration | null> {
  const { data, error } = await supabaseAdmin
    .from('daily_inspirations')
    .select(SELECT)
    .eq('date', date)
    .maybeSingle();
  if (error) throw error;
  return data as DailyInspiration | null;
}

/**
 * Bugünün ilhamını döner; yoksa en az kullanılan, kaynağı doğrulanmış ilhamı seçip kaydeder.
 * Aynı anda iki çağrı gelirse `date` üzerindeki unique kısıt yalnızca birini kabul eder,
 * diğeri kazananın kaydını okur.
 *
 * @returns hiç aktif ilham yoksa null
 */
export async function getOrCreateDailyInspiration(
  now: Date = new Date(),
): Promise<DailyInspiration | null> {
  const today = calendarDate(env.CRON_TIMEZONE, now);

  const existing = await findByDate(today);
  if (existing) return existing;

  const { data: candidate, error: pickError } = await supabaseAdmin
    .from('inspirations')
    .select('id')
    .eq('is_active', true)
    .eq('verified', true)
    .order('used_count', { ascending: true })
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();
  if (pickError) throw pickError;
  if (!candidate) return null;

  const { data: created, error: insertError } = await supabaseAdmin
    .from('daily_inspirations')
    .insert({ date: today, inspiration_id: candidate.id })
    .select(SELECT)
    .single();

  if (insertError) {
    if (insertError.code === UNIQUE_VIOLATION) return findByDate(today);
    throw insertError;
  }

  const { error: countError } = await supabaseAdmin.rpc(
    'increment_inspiration_used_count',
    { inspiration_id: candidate.id },
  );
  if (countError) logger.error('Failed to increment used_count', countError);

  logger.info('🌙 Daily inspiration set', { date: today, inspirationId: candidate.id });
  return created as DailyInspiration;
}
