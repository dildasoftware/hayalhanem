import {
  canWriteLantern,
  holyDayOn,
  isRamadanSeason,
  lanternQuestion,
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
