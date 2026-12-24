import {
  computeStreak,
  daysBetween,
  HOLY_DAYS,
  isIntentionDue,
  nextHolyDay,
  toHijri,
} from '@hayalhanem/shared';

// Diyanet 2027 takvimindeki ay başları ve günler
test.each([
  ['2026-12-10', '1 Recep 1448'],
  ['2027-01-04', '26 Recep 1448'],
  ['2027-01-22', '14 Şaban 1448'],
  ['2027-02-08', '1 Ramazan 1448'],
  ['2027-03-09', '1 Şevval 1448'],
  ['2027-05-16', '10 Zilhicce 1448'],
  ['2027-06-06', '1 Muharrem 1449'],
  ['2027-08-13', '11 Rebiülevvel 1449'],
  ['2027-11-29', '1 Recep 1449'],
])('%s = %s', (date, label) => expect(toHijri(date).label).toBe(label));

test('dini günler sıralı, sıradaki gün doğru', () => {
  expect([...HOLY_DAYS].sort((a, b) => a.date.localeCompare(b.date))).toEqual(HOLY_DAYS);
  expect(nextHolyDay('2026-12-24')?.name).toBe('Miraç Kandili');
  expect(daysBetween('2026-12-24', '2027-01-04')).toBe(11);
  expect(nextHolyDay('2028-01-01')).toBeNull();
});

const daily = { schedule: 'daily', weekday: null, month_day: null } as const;
const friday = { schedule: 'weekly', weekday: 5, month_day: null } as const;

test('haftalık ve dini gün niyetleri doğru günde sıraya gelir', () => {
  expect(isIntentionDue(friday, '2026-12-25')).toBe(true);
  expect(isIntentionDue(friday, '2026-12-24')).toBe(false);
  const holy = { schedule: 'holy_days', weekday: null, month_day: null } as const;
  expect(isIntentionDue(holy, '2027-01-04')).toBe(true);
  expect(isIntentionDue(holy, '2027-01-05')).toBe(false);
});

test('seri: bugün yazılmamışsa bozulmaz, atlanan gün bozar', () => {
  expect(computeStreak(daily, new Set(['2026-12-22', '2026-12-23']), '2026-12-24')).toBe(
    2,
  );
  expect(computeStreak(daily, new Set(['2026-12-21', '2026-12-23']), '2026-12-24')).toBe(
    1,
  );
  expect(computeStreak(daily, new Set(), '2026-12-24')).toBe(0);
  expect(computeStreak(friday, new Set(['2026-12-11', '2026-12-18']), '2026-12-24')).toBe(
    2,
  );
});
