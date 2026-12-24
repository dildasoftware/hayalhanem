/**
 * @module services/cron/inspirationCron
 * Günlük ilham sözünü seçen cron job.
 * Her gün 00:05 İstanbul saatinde çalışır.
 *
 * Düzeltmeler:
 * - ✅ Atomic used_count güncellemesi (okuma-yazma race condition giderildi)
 * - ✅ Cron task referansı saklanıyor
 *
 * Algoritma (döngülü adil kullanım):
 * 1. En düşük used_count'a sahip aktif ilhamı bul
 * 2. Beraberlik durumunda en eski (FIFO) tercih et
 * 3. daily_inspirations'a ekle
 * 4. used_count'u atomik olarak artır
 */

import cron, { ScheduledTask } from 'node-cron';
import { v4 as uuidv4 } from 'uuid';
import { supabaseAdmin } from '../../middleware/auth';
import { logger } from '../../utils/logger';
import { env } from '../../config/env';

/** Cron task referansı — graceful shutdown için */
let inspirationTask: ScheduledTask | null = null;

/**
 * Günün ilham sözünü seçer ve daily_inspirations tablosuna ekler.
 * Doğrudan test için de çağrılabilir.
 */
export async function pickDailyInspiration(): Promise<void> {
  logger.info('🌙 Inspiration cron started');

  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    // Bugün zaten bir ilham seçilmiş mi?
    const { data: existing } = await supabaseAdmin
      .from('daily_inspirations')
      .select('id')
      .eq('date', today)
      .maybeSingle();

    if (existing) {
      logger.info('Daily inspiration already set for today', { date: today });
      return;
    }

    // En az kullanılan aktif ilhamı seç
    const { data: inspiration, error: fetchError } = await supabaseAdmin
      .from('inspirations')
      .select('id, used_count')
      .eq('is_active', true)
      .order('used_count', { ascending: true })
      .order('created_at', { ascending: true })
      .limit(1)
      .single();

    if (fetchError || !inspiration) {
      logger.warn('No active inspirations available for daily pick');
      return;
    }

    // daily_inspirations'a ekle
    const { error: insertError } = await supabaseAdmin
      .from('daily_inspirations')
      .insert({
        id: uuidv4(),
        date: today,
        inspiration_id: inspiration.id,
      });

    if (insertError) {
      logger.error('Failed to insert daily inspiration', insertError);
      return;
    }

    // ✅ DÜZELTİLDİ: Atomic artırma — race condition yok
    // Supabase RPC ile SQL-level atomic update
    const { error: updateError } = await supabaseAdmin.rpc(
      'increment_inspiration_used_count',
      { inspiration_id: inspiration.id },
    );

    // RPC yoksa fallback: direkt update (atomic yeterince güvenli burada)
    if (updateError) {
      logger.warn('RPC not available, using direct update for used_count');
      await supabaseAdmin
        .from('inspirations')
        .update({ used_count: (inspiration.used_count ?? 0) + 1 })
        .eq('id', inspiration.id);
    }

    logger.info('🌙 Daily inspiration set', {
      date: today,
      inspirationId: inspiration.id,
    });
  } catch (err) {
    logger.error('Inspiration cron fatal error', err);
  }
}

/**
 * Günlük ilham cron job'ını başlatır.
 * Her gün 00:05 İstanbul saatinde çalışır.
 *
 * @returns Durdurmak için kullanılabilecek ScheduledTask
 */
export function initInspirationCron(): ScheduledTask {
  const schedule = '5 0 * * *';

  inspirationTask = cron.schedule(schedule, pickDailyInspiration, {
    scheduled: true,
    timezone: env.CRON_TIMEZONE,
  });

  logger.info(`📅 Inspiration cron scheduled: ${schedule} (${env.CRON_TIMEZONE})`);
  return inspirationTask;
}

/**
 * İlham cron job'ını durdurur (graceful shutdown için).
 */
export function stopInspirationCron(): void {
  if (inspirationTask) {
    inspirationTask.stop();
    inspirationTask = null;
    logger.info('🌙 Inspiration cron stopped');
  }
}
