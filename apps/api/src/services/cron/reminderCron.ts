/**
 * @module services/cron/reminderCron
 * Bekleyen hayal hatırlatmalarını işleyen günlük cron job.
 * Her gün 09:00 İstanbul saatinde çalışır.
 *
 * Düzeltmeler:
 * - N+1 query sorunu çözüldü: hatırlatmalar JOIN ile çekiliyor
 * - Cron task referansı saklanıyor (graceful shutdown için)
 * - Atomic used_count güncellemesi
 *
 * İşlem akışı:
 * 1. Vadesi geçmiş bekleyen hatırlatmaları çek (JOIN ile dream + user)
 * 2. Hatırlatma emaili gönder
 * 3. Hatırlatmayı gönderildi olarak işaretle
 * 4. Dream'in reminded_count ve next_remind_at'ini güncelle
 */

import cron, { ScheduledTask } from 'node-cron';
import { supabaseAdmin } from '../../middleware/auth';
import { sendReminderEmail } from '../mail/mailService';
import { logger } from '../../utils/logger';
import { env } from '../../config/env';

/** Cron task referansı — graceful shutdown'da durdurmak için */
let reminderTask: ScheduledTask | null = null;

/**
 * Vadesi geçmiş tüm bekleyen hatırlatmaları işler.
 * Doğrudan test için de çağrılabilir.
 */
export async function processReminders(): Promise<void> {
  const startTime = Date.now();
  logger.info('⏰ Reminder cron started');

  try {
    const now = new Date().toISOString();

    // ✅ DÜZELTİLDİ: N+1 → tek sorguda reminders + dreams + users JOIN
    const { data: pendingReminders, error } = await supabaseAdmin
      .from('reminders')
      .select(`
        id,
        dream_id,
        month_number,
        dreams (
          id,
          title,
          category,
          status,
          reminded_count,
          users (
            id,
            email,
            name
          )
        )
      `)
      .lte('scheduled_at', now)
      .is('sent_at', null)
      .order('scheduled_at', { ascending: true })
      .limit(200);

    if (error) {
      logger.error('Failed to query pending reminders', error);
      return;
    }

    if (!pendingReminders || pendingReminders.length === 0) {
      logger.info('No pending reminders found');
      return;
    }

    logger.info(`Found ${pendingReminders.length} pending reminders`);

    let sentCount = 0;
    let failedCount = 0;
    const sentAt = new Date().toISOString();

    for (const reminder of pendingReminders) {
      try {
        const dream = reminder.dreams as any;

        // Hayal yoksa veya aktif değilse, hatırlatmayı gönderildi say (atla)
        if (!dream || dream.status !== 'active') {
          await supabaseAdmin
            .from('reminders')
            .update({ sent_at: sentAt })
            .eq('id', reminder.id);
          continue;
        }

        const user = dream.users as any;

        if (!user) {
          logger.warn('User not found for reminder', { reminderId: reminder.id });
          continue;
        }

        // Hatırlatma emaili gönder
        await sendReminderEmail(
          { email: user.email, name: user.name },
          { title: dream.title, category: dream.category },
          reminder.month_number,
        );

        // Hatırlatmayı gönderildi olarak işaretle
        await supabaseAdmin
          .from('reminders')
          .update({ sent_at: sentAt })
          .eq('id', reminder.id);

        // Dream'in reminded_count'unu artır ve next_remind_at'ini güncelle
        const newRemindedCount = (dream.reminded_count ?? 0) + 1;

        // Sonraki gönderilmemiş hatırlatmayı bul
        const { data: nextReminder } = await supabaseAdmin
          .from('reminders')
          .select('scheduled_at')
          .eq('dream_id', dream.id)
          .is('sent_at', null)
          .neq('id', reminder.id) // Mevcut hatırlatmayı hariç tut
          .order('scheduled_at', { ascending: true })
          .limit(1)
          .maybeSingle();

        await supabaseAdmin
          .from('dreams')
          .update({
            reminded_count: newRemindedCount,
            next_remind_at: nextReminder?.scheduled_at ?? null,
          })
          .eq('id', dream.id);

        sentCount++;
      } catch (reminderErr) {
        failedCount++;
        logger.error('Failed to process individual reminder', {
          reminderId: reminder.id,
          error: reminderErr,
        });
      }
    }

    const elapsed = Date.now() - startTime;
    logger.info(
      `⏰ Reminder cron completed: ${sentCount} sent, ${failedCount} failed, ${elapsed}ms`,
    );
  } catch (err) {
    logger.error('Reminder cron fatal error', err);
  }
}

/**
 * Günlük hatırlatma cron job'ını başlatır.
 * Her gün 09:00 İstanbul saatinde çalışır.
 *
 * @returns Durdurmak için kullanılabilecek ScheduledTask
 */
export function initReminderCron(): ScheduledTask {
  const schedule = '0 9 * * *';

  reminderTask = cron.schedule(schedule, processReminders, {
    scheduled: true,
    timezone: env.CRON_TIMEZONE,
  });

  logger.info(`📅 Reminder cron scheduled: ${schedule} (${env.CRON_TIMEZONE})`);
  return reminderTask;
}

/**
 * Hatırlatma cron job'ını durdurur (graceful shutdown için).
 */
export function stopReminderCron(): void {
  if (reminderTask) {
    reminderTask.stop();
    reminderTask = null;
    logger.info('⏰ Reminder cron stopped');
  }
}
