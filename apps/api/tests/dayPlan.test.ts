import {
  applyPlan,
  canPlan,
  loneFridays,
  ramadanOn,
  suggestedDays,
  type DayPlan,
} from '@hayalhanem/shared';

const today = '2026-12-29';
const r = ramadanOn(today)!;

test('öneriler: bugünden sonrası, Ramazan’ın hemen öncesi hariç', () => {
  const weekly = suggestedDays(r, today, 'haftalik');
  expect(weekly[0]).toBe('2026-12-31');
  expect(weekly.at(-1)).toBe('2027-02-04');
  expect(weekly).toHaveLength(11);
  // Recep'in 13-15'i geçti, Şaban'ınkiler kaldı
  expect(suggestedDays(r, today, 'ak-gunler')).toEqual([
    '2027-01-21',
    '2027-01-22',
    '2027-01-23',
  ]);
});

test('geçmiş gün ve Ramazan günü planlanamaz', () => {
  expect(canPlan(r, today, today)).toBe(true);
  expect(canPlan(r, '2026-12-28', today)).toBe(false);
  expect(canPlan(r, '2027-02-07', today)).toBe(true);
  expect(canPlan(r, '2027-02-08', today)).toBe(false);
});

test('bir gün ya nafile ya kaza; diğer planlar yerinde kalır', () => {
  let plan: DayPlan[] = applyPlan([], 'kuran', ['2027-01-04'], true);
  plan = applyPlan(plan, 'nafile', ['2027-01-04'], true);
  plan = applyPlan(plan, 'kaza', ['2027-01-04'], true);
  expect(plan.map((p) => p.kind)).toEqual(['kuran', 'kaza']);
  plan = applyPlan(plan, 'kaza', ['2027-01-04'], false);
  expect(plan.map((p) => p.kind)).toEqual(['kuran']);
});

test('yalnız cuma fark edilir, yanında oruç varsa edilmez', () => {
  const friday = applyPlan([], 'nafile', ['2027-01-15'], true);
  expect(loneFridays(friday)).toEqual(['2027-01-15']);
  expect(loneFridays(applyPlan(friday, 'kaza', ['2027-01-14'], true))).toEqual([]);
  expect(loneFridays(applyPlan([], 'kaza', ['2027-01-15'], true))).toEqual([]);
});
