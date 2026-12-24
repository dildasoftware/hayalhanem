import { calendarDate, formatDurationTr } from '../src/utils/date';

test('00:05 İstanbul, UTC gününü değil İstanbul gününü verir', () => {
  const at = new Date('2026-12-25T00:05:00+03:00');
  expect(at.toISOString().slice(0, 10)).toBe('2026-12-24');
  expect(calendarDate('Europe/Istanbul', at)).toBe('2026-12-25');
});

test.each([
  ['2026-01-01', '2026-01-01', '1 günden kısa'],
  ['2026-01-01', '2026-01-13', '12 gün'],
  ['2026-01-01', '2026-06-01', '5 ay'],
  ['2026-01-01', '2027-01-01', '1 yıl'],
  ['2026-01-01', '2027-03-01', '1 yıl 2 ay'],
])('%s → %s = %s', (from, to, expected) => {
  expect(formatDurationTr(from, to)).toBe(expected);
});
