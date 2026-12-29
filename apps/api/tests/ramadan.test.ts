import {
  canWriteLantern,
  holyDayOn,
  isPrepWeekStart,
  isRamadanSeason,
  lanternQuestion,
  PREP_WEEKS,
  prepWeekOn,
  ramadanOn,
} from '@hayalhanem/shared';

test('2027 Ramazanı: önce, içinde, bayram', () => {
  expect(ramadanOn('2026-12-28')).toEqual({
    start: '2027-02-08',
    bayram: '2027-03-09',
    days: 29,
    hijriYear: 1448,
    stage: 'before',
    day: null,
  });
  expect(ramadanOn('2027-02-07')!.stage).toBe('before');
  expect(ramadanOn('2027-02-08')).toMatchObject({ stage: 'during', day: 1 });
  expect(ramadanOn('2027-03-08')).toMatchObject({ stage: 'during', day: 29 });
  expect(ramadanOn('2027-03-09')).toMatchObject({ stage: 'after', day: null });
  // Yeni takvim girilene kadar geçen Ramazan'ın defteri açık kalır
  expect(ramadanOn('2027-12-01')!.stage).toBe('after');
});

test('gelecek güne ve Ramazan dışına kandil bırakılamaz', () => {
  const r = ramadanOn('2027-02-20')!;
  expect(canWriteLantern(r, '2027-02-20', '2027-02-20')).toBe(true);
  expect(canWriteLantern(r, '2027-02-08', '2027-02-20')).toBe(true);
  expect(canWriteLantern(r, '2027-02-21', '2027-02-20')).toBe(false);
  expect(canWriteLantern(r, '2027-02-07', '2027-02-20')).toBe(false);
  expect(canWriteLantern(r, '2027-03-09', '2027-03-12')).toBe(false);
});

test('menüde yalnızca mevsiminde görünür', () => {
  const season = (d: string) => isRamadanSeason(ramadanOn(d)!, d);
  expect(season('2026-12-09')).toBe(false);
  expect(season('2026-12-10')).toBe(true);
  expect(season('2027-03-23')).toBe(true);
  expect(season('2027-03-24')).toBe(false);
});

test('Kadir Gecesi sorusu Kadir Gecesi akşamına denk gelir', () => {
  expect(ramadanOn('2027-03-05')!.day).toBe(26);
  expect(holyDayOn('2027-03-05')!.name).toBe('Kadir Gecesi');
  expect(lanternQuestion(26)).toMatch(/Bu gece/);
  expect(lanternQuestion(29)).toMatch(/Son iftar/);
});

test('hazırlık: altı hafta, Ramazan başlayınca biter', () => {
  const left = (d: string) => prepWeekOn(ramadanOn(d)!, d)?.left ?? null;
  expect(left('2026-12-12')).toBe(6);
  expect(left('2026-12-30')).toBe(6);
  expect(left('2027-01-04')).toBe(5);
  expect(left('2027-02-07')).toBe(1);
  expect(left('2027-02-08')).toBeNull();
  const keys = PREP_WEEKS.flatMap((w) => [w.heart.key, w.body.key]);
  expect(new Set(keys).size).toBe(12);

  // Haftalık hatırlatma her hafta için bir kez
  const sent = [];
  for (let i = 0; i < 90; i++) {
    const d = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);
    const r = ramadanOn(d)!;
    if (isPrepWeekStart(r, d)) sent.push(prepWeekOn(r, d)!.left);
  }
  expect(sent).toEqual([6, 5, 4, 3, 2, 1]);
});
