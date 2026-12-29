import { addDays, daysBetween, toHijri, weekdayOf } from './calendar';
import type { Ramadan } from './ramadan';

/**
 * Üç aylar planı: Recep ve Şaban günlerine ne ayırmak istediğini işaretleme.
 * Yalnızca niyet edilen gün tutulur; yapıldı/yapılmadı ve sayaç bilerek yoktur.
 */
export const PLAN_KINDS = ['nafile', 'kaza', 'kuran', 'iyilik', 'ziyaret'] as const;
export type PlanKind = (typeof PLAN_KINDS)[number];

export const PLAN_LABELS: Record<PlanKind, string> = {
  nafile: 'Nafile oruç',
  kaza: 'Kaza orucu',
  kuran: 'Kur’an',
  iyilik: 'Sadaka ve iyilik',
  ziyaret: 'Ziyaret',
};

/** "Kaza orucu, Kur’an ve Ziyaret" */
export const planText = (kinds: PlanKind[]): string =>
  new Intl.ListFormat('tr').format(kinds.map((k) => PLAN_LABELS[k]));

export interface DayPlan {
  date: string;
  kind: PlanKind;
}

export const isFast = (kind: PlanKind): boolean => kind === 'nafile' || kind === 'kaza';

/** Bugünden Ramazan'ın son gecesine kadar */
export function canPlan(ramadan: Ramadan, date: string, today: string): boolean {
  return today <= date && date < ramadan.start;
}

/** Bir gün hem nafile hem kaza olamaz: yenisi eskisinin yerine geçer. */
export function applyPlan(
  plan: DayPlan[],
  kind: PlanKind,
  dates: string[],
  on: boolean,
): DayPlan[] {
  const days = new Set(dates);
  const rest = plan.filter(
    (p) =>
      !days.has(p.date) || (p.kind !== kind && !(on && isFast(kind) && isFast(p.kind))),
  );
  return on ? [...rest, ...dates.map((date) => ({ date, kind }))] : rest;
}

/** Ramazan'dan bir iki gün önce oruca başlanmaz (Buhari, Savm 14); öneriler o günleri atlar */
export const isEveOfRamadan = (ramadan: Ramadan, date: string): boolean =>
  daysBetween(date, ramadan.start) <= 2;

export type FastSet = 'haftalik' | 'ak-gunler';

/** Tavsiye edilen nafile günlerinden kalanlar: pazartesi-perşembe ya da ayın 13, 14, 15'i */
export function suggestedDays(ramadan: Ramadan, today: string, set: FastSet): string[] {
  const days = [];
  for (let d = today; canPlan(ramadan, d, today); d = addDays(d, 1)) {
    if (isEveOfRamadan(ramadan, d)) continue;
    const fits =
      set === 'haftalik'
        ? [1, 4].includes(weekdayOf(d))
        : [13, 14, 15].includes(toHijri(d).day);
    if (fits) days.push(d);
  }
  return days;
}

/** Tek başına cuma günü nafile oruç tenzihen mekruh; önüne ya da arkasına bir gün eklenir */
export function loneFridays(plan: DayPlan[]): string[] {
  const fasts = new Set(plan.filter((p) => isFast(p.kind)).map((p) => p.date));
  return plan
    .filter(
      ({ date, kind }) =>
        kind === 'nafile' &&
        weekdayOf(date) === 5 &&
        !fasts.has(addDays(date, -1)) &&
        !fasts.has(addDays(date, 1)),
    )
    .map((p) => p.date);
}
