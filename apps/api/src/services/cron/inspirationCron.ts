/**
 * @module services/cron/inspirationCron
 * Günlük ilham sözünü seçen cron job.
 * Her gün 00:05 İstanbul saatinde çalışır.
 * Seçim mantığı: services/inspiration/dailyInspiration
 */

import cron, { ScheduledTask } from 'node-cron';
import { getOrCreateDailyInspiration } from '../inspiration/dailyInspiration';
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
    const daily = await getOrCreateDailyInspiration();
    if (!daily) logger.warn('No active inspirations available for daily pick');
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
