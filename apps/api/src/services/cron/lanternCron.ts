/**
 * @module services/cron/lanternCron
 * Ramazan akşamı hatırlatması; Ramazan'dan önceki altı haftada haftada bir hazırlık. Yalnızca ayarlardan isteyenlere ve o akşam henüz
 * yazmamış olanlara gider. Her gün 20:30 İstanbul.
 */

import cron, { ScheduledTask } from 'node-cron';
import {
  isPrepWeekStart,
  lanternQuestion,
  prepWeekOn,
  ramadanOn,
} from '@hayalhanem/shared';
import { env } from '../../config/env';
import { supabaseAdmin } from '../../middleware/auth';
import { calendarDate } from '../../utils/date';
import { fetchAll } from '../../utils/http';
import { logger } from '../../utils/logger';
import { sendLanternEmail, sendPrepEmail } from '../mail/mailService';
import { sendPush } from '../push';

let task: ScheduledTask | null = null;

export async function processLanternReminders(now: Date = new Date()): Promise<void> {
  const today = calendarDate(env.CRON_TIMEZONE, now);
  const ramadan = ramadanOn(today);
  if (!ramadan) return;
  const { day } = ramadan;
  const week = isPrepWeekStart(ramadan, today) ? prepWeekOn(ramadan, today) : null;
  if (!day && !week) return;

  try {
    const [users, written] = await Promise.all([
      fetchAll<{ id: string; email: string; name: string; email_reminders: boolean }>(
        (from, to) =>
          supabaseAdmin
            .from('users')
            .select('id, email, name, email_reminders')
            .eq('ramadan_reminder', true)
            .order('id')
            .range(from, to),
      ),
      fetchAll<{ user_id: string }>((from, to) =>
        supabaseAdmin
          .from('journal_entries')
          .select('user_id')
          .eq('lantern', true)
          .eq('entry_date', today)
          .order('user_id')
          .range(from, to),
      ),
    ]);
    const done = new Set(written.map((w) => w.user_id));
    let sent = 0;
    for (const user of users) {
      if (done.has(user.id)) continue;
      try {
        if (week) {
          if (user.email_reminders)
            await sendPrepEmail(user, week, `prep-${user.id}-${today}`);
          await sendPush(user.id, {
            title: `Ramazan’a ${week.left} hafta kaldı`,
            body: `${week.heart.title}. ${week.body.title}.`,
            path: '/ramazan',
            tag: `hazirlik-${today}`,
          });
          sent++;
          continue;
        }
        if (!day) continue;
        // Aynı gün ikinci kez çalışırsa anahtar sayesinde ikinci mail gitmez
        if (user.email_reminders)
          await sendLanternEmail(
            user,
            { number: day, question: lanternQuestion(day) },
            `lantern-${user.id}-${today}`,
          );
        await sendPush(user.id, {
          title: `${day}. akşamın kandili`,
          body: lanternQuestion(day),
          path: '/ramazan',
          tag: `kandil-${today}`,
        });
        sent++;
      } catch (err) {
        logger.error('Failed to send lantern reminder', err);
      }
    }
    logger.info(`Lantern reminders completed: ${sent} sent`);
  } catch (err) {
    logger.error('Lantern reminders fatal error', err);
  }
}

export function initLanternCron(): ScheduledTask {
  task = cron.schedule('30 20 * * *', () => processLanternReminders(), {
    scheduled: true,
    timezone: env.CRON_TIMEZONE,
  });
  return task;
}

export function stopLanternCron(): void {
  task?.stop();
  task = null;
}
