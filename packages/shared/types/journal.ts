import { addDays, holyDayOn, weekdayOf } from './calendar';

/** Niyetin ne sıklıkla tekrarlandığı */
export type IntentionSchedule = 'daily' | 'weekly' | 'monthly' | 'holy_days';

/** Tekrarlayan niyet kaydı */
export interface Intention {
  id: string;
  user_id: string;
  title: string;
  note: string | null;
  schedule: IntentionSchedule;
  /** weekly için 0 (Pazar) – 6 (Cumartesi) */
  weekday: number | null;
  /** monthly için 1 – 28 */
  month_day: number | null;
  is_active: boolean;
  email_prompt: boolean;
  created_at: string;
}

/** Listeleme yanıtı: niyet + bugünkü durumu */
export interface IntentionWithProgress extends Intention {
  due_today: boolean;
  done_today: boolean;
  /** Üst üste yerine getirilen tekrar sayısı */
  streak: number;
}

export interface CreateIntentionInput {
  title: string;
  note?: string | null;
  schedule: IntentionSchedule;
  weekday?: number | null;
  month_day?: number | null;
  email_prompt?: boolean;
}

export type UpdateIntentionInput = Partial<
  Pick<Intention, 'title' | 'note' | 'is_active' | 'email_prompt'>
>;

/** Manevi günlük kaydı */
export interface JournalEntry {
  id: string;
  user_id: string;
  intention_id: string | null;
  /** YYYY-MM-DD */
  entry_date: string;
  content: string;
  /** Ramazan akşamının cümlesi */
  lantern?: boolean | null;
  created_at: string;
  updated_at: string | null;
  intention?: Pick<Intention, 'title'> | null;
}

export interface CreateJournalEntryInput {
  content: string;
  intention_id?: string | null;
  entry_date?: string;
}

export const WEEKDAY_LABELS = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
] as const;

type ScheduleFields = Pick<Intention, 'schedule' | 'weekday' | 'month_day'>;

/** Niyetin verilen takvim gününde sırası mı? */
export function isIntentionDue(intention: ScheduleFields, date: string): boolean {
  switch (intention.schedule) {
    case 'daily':
      return true;
    case 'weekly':
      return weekdayOf(date) === intention.weekday;
    case 'monthly':
      return Number(date.slice(8, 10)) === intention.month_day;
    case 'holy_days':
      return holyDayOn(date) !== null;
  }
}

/** "Her gün", "Her Cuma", "Her ayın 3. günü", "Kandil ve bayramlarda" */
export function describeSchedule(intention: ScheduleFields): string {
  switch (intention.schedule) {
    case 'daily':
      return 'Her gün';
    case 'weekly':
      return `Her ${WEEKDAY_LABELS[intention.weekday ?? 5]}`;
    case 'monthly':
      return `Her ayın ${intention.month_day}. günü`;
    case 'holy_days':
      return 'Kandil ve bayramlarda';
  }
}

/** Seri hesabında geriye bakılan en fazla gün */
export const STREAK_WINDOW_DAYS = 366;

/**
 * Bugünden geriye, sırası gelen günlerin kaçının üst üste yazıldığını sayar.
 * Bugün henüz yazılmadıysa seri bozulmuş sayılmaz.
 */
export function computeStreak(
  intention: ScheduleFields,
  entryDates: ReadonlySet<string>,
  today: string,
): number {
  let streak = 0;
  for (let i = 0; i <= STREAK_WINDOW_DAYS; i++) {
    const date = addDays(today, -i);
    if (!isIntentionDue(intention, date)) continue;
    if (entryDates.has(date)) streak++;
    else if (i > 0) break;
  }
  return streak;
}
