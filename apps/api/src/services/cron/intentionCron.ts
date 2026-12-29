/**
 * @module services/cron/intentionCron
 * O gün sırası gelen niyetler için kullanıcı başına tek hatırlatma e-postası.
 * Her gün 08:00 İstanbul saatinde çalışır.
 */

import cron, { ScheduledTask } from 'node-cron';
import {
  daysBetween,
  HOLY_DAYS,
  holyDayOn,
  isIntentionDue,
  toHijri,
  type Intention,
} from '@hayalhanem/shared';
import { env } from '../../config/env';
import { supabaseAdmin } from '../../middleware/auth';
import { calendarDate } from '../../utils/date';
import { fetchAll } from '../../utils/http';
import { logger } from '../../utils/logger';
import { sendIntentionEmail } from '../mail/mailService';
import { sendPush } from '../push';

let task: ScheduledTask | null = null;

type Row = Pick<Intention, 'id' | 'title' | 'schedule' | 'weekday' | 'month_day'> & {
  last_prompted_on: string | null;
  users: { id: string; email: string; name: string; email_reminders: boolean };
};

export async function processIntentions(now: Date = new Date()): Promise<void> {
  const today = calendarDate(env.CRON_TIMEZONE, now);

  const remainingDays = daysBetween(today, HOLY_DAYS[HOLY_DAYS.length - 1].date);
  if (remainingDays < 60) {
    logger.warn(
      'Dini günler listesi bitmek üzere: packages/shared/types/calendar.ts güncellenmeli',
    );
  }

  try {
    const rows = (await fetchAll((from, to) =>
      supabaseAdmin
        .from('intentions')
        .select(
          'id, title, schedule, weekday, month_day, last_prompted_on, users!inner(id, email, name, email_reminders)',
        )
        .eq('is_active', true)
        .eq('email_prompt', true)
        .order('id')
        .range(from, to),
    )) as unknown as Row[];

    const byUser = new Map<string, Row[]>();
    for (const row of rows) {
      if (row.last_prompted_on === today || !isIntentionDue(row, today)) continue;
      byUser.set(row.users.id, [...(byUser.get(row.users.id) ?? []), row]);
    }

    const day = { hijri: toHijri(today).label, holyDay: holyDayOn(today)?.name ?? null };
    let sent = 0;
    let failed = 0;

    for (const [userId, due] of byUser) {
      try {
        if (due[0].users.email_reminders)
          await sendIntentionEmail(
            due[0].users,
            due.map((i) => i.title),
            day,
            `intentions-${userId}-${today}`,
          );
        const { error } = await supabaseAdmin
          .from('intentions')
          .update({ last_prompted_on: today })
          .in(
            'id',
            due.map((i) => i.id),
          );
        if (error) throw error;
        await sendPush(userId, {
          title: 'Bugünkü niyetin',
          body: due
            .map((i) => i.title)
            .join(', ')
            .slice(0, 160),
          path: '/gunluk',
          tag: `niyet-${today}`,
        });
        sent++;
      } catch (err) {
        failed++;
        logger.error('Failed to send intention prompt', {
          userId,
          error: err instanceof Error ? err.message : err,
        });
      }
    }
    logger.info(`🤲 Intention cron completed: ${sent} sent, ${failed} failed`);
  } catch (err) {
    logger.error('Intention cron fatal error', err);
  }
}

export function initIntentionCron(): ScheduledTask {
  const schedule = '0 8 * * *';
  task = cron.schedule(schedule, () => processIntentions(), {
    scheduled: true,
    timezone: env.CRON_TIMEZONE,
  });
  logger.info(`📅 Intention cron scheduled: ${schedule} (${env.CRON_TIMEZONE})`);
  return task;
}

export function stopIntentionCron(): void {
  task?.stop();
  task = null;
}
