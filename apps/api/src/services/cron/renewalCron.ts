/**
 * @module services/cron/renewalCron
 * Süresi yaklaşan abonelikler için yenileme hatırlatma cron job'ı.
 * Her gün 10:00 İstanbul saatinde çalışır.
 */

import cron, { ScheduledTask } from 'node-cron';
import { supabaseAdmin } from '../../middleware/auth';
import { sendRenewalEmail } from '../mail/mailService';
import { logger } from '../../utils/logger';
import { env } from '../../config/env';
import { calendarDate } from '../../utils/date';
import { daysBetween } from '@hayalhanem/shared';

/** Cron task referansı — graceful shutdown için */
let renewalTask: ScheduledTask | null = null;

/** Dönemi biten abonelikleri (iptal edilenler dahil) kapatır, planı ücretsize döndürür. */
export async function expireSubscriptions(now: Date = new Date()): Promise<void> {
  const nowIso = now.toISOString();
  const { error: subError } = await supabaseAdmin
    .from('subscriptions')
    .update({ status: 'expired' })
    .in('status', ['active', 'cancelled'])
    .lt('end_date', nowIso);
  const { data, error: userError } = await supabaseAdmin
    .from('users')
    .update({ plan: 'free', plan_expires_at: null })
    .neq('plan', 'free')
    .lt('plan_expires_at', nowIso)
    .select('id');

  if (subError || userError)
    logger.error('Failed to expire subscriptions', subError ?? userError);
  else if (data.length > 0) logger.info(`💳 ${data.length} plan süresi doldu`);
}

/**
 * Süresi dolmak üzere olan abonelikler için yenileme hatırlatması gönderir.
 * 7 gün ve 3 gün öncesinde email gönderir.
 */
export async function processRenewalReminders(): Promise<void> {
  logger.info('💳 Renewal cron started');

  try {
    const now = new Date();
    const sevenDaysFromNow = new Date(now);
    // +8: 7. takvim gününün tamamı sorguya girsin; kesin gün aşağıda hesaplanır
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 8);

    // Sonraki 7 gün içinde sona erecek aktif abonelikleri bul
    const { data: expiringSubscriptions, error } = await supabaseAdmin
      .from('subscriptions')
      .select(
        `
        id,
        user_id,
        plan,
        end_date,
        billing_cycle,
        users (
          email,
          name
        )
      `,
      )
      .eq('status', 'active')
      .not('end_date', 'is', null)
      .gte('end_date', now.toISOString())
      .lte('end_date', sevenDaysFromNow.toISOString());

    if (error) {
      logger.error('Failed to query expiring subscriptions', error);
      return;
    }

    if (!expiringSubscriptions || expiringSubscriptions.length === 0) {
      logger.info('No subscriptions expiring in the next 7 days');
      return;
    }

    logger.info(`Found ${expiringSubscriptions.length} subscription(s) expiring soon`);

    let sentCount = 0;
    let failedCount = 0;

    for (const sub of expiringSubscriptions) {
      try {
        const user = sub.users as any;

        if (!user) {
          logger.warn('User not found for renewal reminder', {
            subscriptionId: sub.id,
            userId: sub.user_id,
          });
          continue;
        }

        const daysUntilExpiry = daysBetween(
          calendarDate(env.CRON_TIMEZONE, now),
          calendarDate(env.CRON_TIMEZONE, new Date(sub.end_date)),
        );

        // Sadece 7 gün ve 3 gün öncesinde email gönder
        if (daysUntilExpiry !== 7 && daysUntilExpiry !== 3) {
          continue;
        }

        await sendRenewalEmail(
          { email: user.email, name: user.name },
          { plan: sub.plan, end_date: sub.end_date },
          `renewal-${sub.id}-${daysUntilExpiry}`,
        );

        sentCount++;
      } catch (subErr) {
        failedCount++;
        logger.error('Failed to process renewal reminder', {
          subscriptionId: sub.id,
          error: subErr,
        });
      }
    }

    logger.info(`💳 Renewal cron completed: ${sentCount} sent, ${failedCount} failed`);
  } catch (err) {
    logger.error('Renewal cron fatal error', err);
  }
}

/**
 * Yenileme hatırlatma cron job'ını başlatır.
 * Her gün 10:00 İstanbul saatinde çalışır.
 *
 * @returns Durdurmak için kullanılabilecek ScheduledTask
 */
export function initRenewalCron(): ScheduledTask {
  const schedule = '0 10 * * *';

  renewalTask = cron.schedule(
    schedule,
    async () => {
      await expireSubscriptions();
      await processRenewalReminders();
    },
    {
      scheduled: true,
      timezone: env.CRON_TIMEZONE,
    },
  );

  logger.info(`📅 Renewal cron scheduled: ${schedule} (${env.CRON_TIMEZONE})`);
  return renewalTask;
}

/**
 * Yenileme cron job'ını durdurur (graceful shutdown için).
 */
export function stopRenewalCron(): void {
  if (renewalTask) {
    renewalTask.stop();
    renewalTask = null;
    logger.info('💳 Renewal cron stopped');
  }
}
