/**
 * @module services/cron/reminderCron
 * Bekleyen hayal hatırlatmalarını işleyen günlük cron job.
 * Her gün 09:00 İstanbul saatinde çalışır.
 *
 * İşlem akışı:
 * 1. Vadesi geçmiş bekleyen hatırlatmaları çek (JOIN ile dream + user)
 * 2. Hatırlatma emaili gönder
 * 3. Hatırlatmayı gönderildi olarak işaretle
 * 4. Dream'in reminded_count ve next_remind_at'ini güncelle
 */

import cron, { ScheduledTask } from 'node-cron';
import { supabaseAdmin } from '../../middleware/auth';
import { periodLabel, quoted, sendReminderEmail } from '../mail/mailService';
import { sendPush } from '../push';
import { logger } from '../../utils/logger';
import { env } from '../../config/env';

/** Cron task referansı — graceful shutdown'da durdurmak için */
let reminderTask: ScheduledTask | null = null;

const BATCH_SIZE = 200;

/** Hatırlatmayı gönderildi olarak işaretler; yazılamazsa hata fırlatır. */
async function markSent(reminderId: string, sentAt: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('reminders')
    .update({ sent_at: sentAt })
    .eq('id', reminderId);
  if (error) throw new Error(`sent_at yazılamadı: ${error.message}`);
}

/**
 * Vadesi geçmiş tüm bekleyen hatırlatmaları işler.
 * Doğrudan test için de çağrılabilir.
 */
export async function processReminders(): Promise<void> {
  const startTime = Date.now();
  logger.info('⏰ Reminder cron started');

  try {
    const now = new Date().toISOString();
    let sentCount = 0;
    let failedCount = 0;

    // Bekleyenler bitene kadar parti parti işle. Başarısız olanlar sent_at'siz kalır
    // ve sıranın başında durur; aynı turda tekrar denememek için onları atlarız.
    for (;;) {
      // Tek sorguda reminders + dreams + users JOIN
      const { data: pendingReminders, error } = await supabaseAdmin
        .from('reminders')
        .select(
          `
        id,
        dream_id,
        month_number,
        dreams (
          id,
          title,
          created_at,
          status,
          reminded_count,
          users (
            id,
            email,
            name,
            email_reminders
          )
        )
      `,
        )
        .lte('scheduled_at', now)
        .is('sent_at', null)
        .order('scheduled_at', { ascending: true })
        .order('id', { ascending: true })
        .range(failedCount, failedCount + BATCH_SIZE - 1);

      if (error) {
        logger.error('Failed to query pending reminders', error);
        break;
      }

      if (!pendingReminders || pendingReminders.length === 0) break;

      logger.info(`Processing ${pendingReminders.length} pending reminders`);

      const sentAt = new Date().toISOString();

      for (const reminder of pendingReminders) {
        try {
          const dream = reminder.dreams as any;

          // Hayal yoksa veya aktif değilse, hatırlatmayı gönderildi say (atla)
          if (!dream || dream.status !== 'active') {
            await markSent(reminder.id, sentAt);
            continue;
          }

          const user = dream.users as any;

          if (!user) {
            throw new Error('User not found for reminder');
          }

          // E-postayı kapatana mail gitmez; hatırlatma panelde ve telefon bildiriminde görünür.
          // Gönderim başarısızsa hata fırlar, sent_at yazılmaz ve yarın yeniden denenir
          if (user.email_reminders)
            await sendReminderEmail(
              { email: user.email, name: user.name },
              { id: dream.id, title: dream.title, sealedAt: dream.created_at },
              reminder.month_number,
              `reminder-${reminder.id}`,
            );

          // Hatırlatmayı gönderildi olarak işaretle
          await markSent(reminder.id, sentAt);
          sentCount++;
          await sendPush(user.id, {
            title: 'Geçmişteki senden mektup var',
            body: `${quoted(dream.title)} hayalinin üzerinden ${periodLabel(reminder.month_number)} geçti.`,
            path: `/hayal/${dream.id}`,
            tag: `hayal-${reminder.id}`,
          });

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
        } catch (reminderErr) {
          failedCount++;
          logger.error('Failed to process individual reminder', {
            reminderId: reminder.id,
            error: reminderErr instanceof Error ? reminderErr.message : reminderErr,
          });
        }
      }

      if (pendingReminders.length < BATCH_SIZE) break;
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
