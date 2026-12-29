/**
 * @module services/cron/letterCron
 * Açılış günü gelen ortak mektupları hane halkına, bayram mektuplarını sahibine,
 * sevdiğine yazılanları gönderenine haber verir. Her gün 09:00 İstanbul.
 *
 * Mektubun açılması bu işe bağlı değildir; tarih gelince API sayfaları kendiliğinden açar.
 */

import cron, { type ScheduledTask } from 'node-cron';
import { env } from '../../config/env';
import { supabaseAdmin } from '../../middleware/auth';
import { calendarDate } from '../../utils/date';
import { fetchAll } from '../../utils/http';
import { logger } from '../../utils/logger';
import {
  sendGiftDueEmail,
  sendLetterOpenedEmail,
  sendRamadanLetterEmail,
} from '../mail/mailService';
import { sendPush } from '../push';

let task: ScheduledTask | null = null;

interface DueLetter {
  id: string;
  title: string;
  opens_on: string;
  households: {
    name: string;
    household_members: {
      joined_at: string;
      users: { id: string; email: string; name: string; email_reminders: boolean };
    }[];
  };
  letter_pages: { id: string }[];
}

export async function processLetters(): Promise<void> {
  try {
    const letters = await fetchAll<DueLetter>((from, to) =>
      supabaseAdmin
        .from('household_letters')
        .select(
          `id, title, opens_on, letter_pages(id),
           households(name, household_members(joined_at, users(id, email, name, email_reminders)))`,
        )
        .lte('opens_on', calendarDate(env.CRON_TIMEZONE))
        .is('notified_at', null)
        .order('id')
        .range(from, to)
        .returns<DueLetter[]>(),
    );

    for (const letter of letters) {
      let failed = 0;
      // Kimse yazmadıysa haber verilecek bir şey yok
      const readers = letter.letter_pages.length
        ? letter.households.household_members.filter(
            (m) =>
              letter.opens_on > calendarDate(env.CRON_TIMEZONE, new Date(m.joined_at)),
          )
        : [];
      for (const { users: user } of readers) {
        try {
          if (user.email_reminders)
            await sendLetterOpenedEmail(
              { email: user.email, name: user.name },
              { id: letter.id, title: letter.title, household: letter.households.name },
              // Biri başarısız olup yarın yeniden denenirse diğerlerine ikinci mail gitmesin
              `letter-${letter.id}-${user.id}`,
            );
          await sendPush(user.id, {
            title: 'Hane mektubunuz açıldı',
            body: `${letter.households.name}: ${letter.title}`,
            path: '/hane',
            tag: `hane-${letter.id}`,
          });
        } catch (err) {
          failed++;
          logger.error('Failed to send letter email', err);
        }
      }
      if (failed) continue;
      const { error } = await supabaseAdmin
        .from('household_letters')
        .update({ notified_at: new Date().toISOString() })
        .eq('id', letter.id);
      if (error) logger.error('Failed to mark letter as notified', error);
    }
    logger.info(`Letter cron completed: ${letters.length} letters`);
  } catch (err) {
    logger.error('Letter cron fatal error', err);
  }
}

interface DueRamadanLetter {
  id: string;
  users: { id: string; email: string; name: string; email_reminders: boolean };
}

export async function processRamadanLetters(): Promise<void> {
  try {
    const letters = await fetchAll<DueRamadanLetter>((from, to) =>
      supabaseAdmin
        .from('ramadan_letters')
        .select('id, users(id, email, name, email_reminders)')
        .lte('opens_on', calendarDate(env.CRON_TIMEZONE))
        .is('notified_at', null)
        .order('id')
        .range(from, to)
        .returns<DueRamadanLetter[]>(),
    );
    for (const { id, users: user } of letters) {
      try {
        if (user.email_reminders) await sendRamadanLetterEmail(user, `ramadan-${id}`);
        const { error } = await supabaseAdmin
          .from('ramadan_letters')
          .update({ notified_at: new Date().toISOString() })
          .eq('id', id);
        if (error) throw error;
        await sendPush(user.id, {
          title: 'Bayramın mübarek olsun',
          body: 'Ramazan’da kendine yazdığın mektup açıldı.',
          path: '/ramazan',
          tag: `ramazan-${id}`,
        });
      } catch (err) {
        logger.error('Failed to send Ramadan letter email', err);
      }
    }
    logger.info(`Ramadan letters completed: ${letters.length}`);
  } catch (err) {
    logger.error('Ramadan letters fatal error', err);
  }
}

interface DueGift {
  id: string;
  code: string;
  to_name: string;
  opened_at: string | null;
  users: { id: string; email: string; name: string; email_reminders: boolean };
}

/** Sevdiğine yazılan mektupların günü geldiğini gönderene bildirir. */
export async function processGiftLetters(): Promise<void> {
  try {
    const letters = await fetchAll<DueGift>((from, to) =>
      supabaseAdmin
        .from('gift_letters')
        .select('id, code, to_name, opened_at, users(id, email, name, email_reminders)')
        .lte('opens_on', calendarDate(env.CRON_TIMEZONE))
        .is('notified_at', null)
        .order('id')
        .range(from, to)
        .returns<DueGift[]>(),
    );
    for (const letter of letters) {
      try {
        if (letter.users.email_reminders && !letter.opened_at)
          await sendGiftDueEmail(
            letter.users,
            { toName: letter.to_name, code: letter.code },
            `gift-due-${letter.id}`,
          );
        const { error } = await supabaseAdmin
          .from('gift_letters')
          .update({ notified_at: new Date().toISOString() })
          .eq('id', letter.id);
        if (error) throw error;
        if (!letter.opened_at)
          await sendPush(letter.users.id, {
            title: 'Mektubunun günü geldi',
            body: `${letter.to_name} artık mektubunu açabilir. Bağlantıyı hatırlatmak ister misin?`,
            path: '/mektup',
            tag: `mektup-${letter.id}`,
          });
      } catch (err) {
        logger.error('Failed to send gift letter email', err);
      }
    }
    logger.info(`Gift letters completed: ${letters.length}`);
  } catch (err) {
    logger.error('Gift letters fatal error', err);
  }
}

/** Günü gelen bütün mektuplar */
export async function processAllLetters(): Promise<void> {
  await processLetters();
  await processRamadanLetters();
  await processGiftLetters();
}

export function initLetterCron(): ScheduledTask {
  task = cron.schedule('0 9 * * *', processAllLetters, {
    scheduled: true,
    timezone: env.CRON_TIMEZONE,
  });
  return task;
}

export function stopLetterCron(): void {
  task?.stop();
  task = null;
}
