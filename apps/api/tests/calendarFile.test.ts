import { giftCalendar } from '../src/utils/calendarFile';

test('takvim dosyası: tüm gün, kaçışlı ad, 75 baytı aşmayan satırlar', () => {
  const file = giftCalendar({
    id: 'x',
    from: 'Dilara, Ömer; ve şu çok uzun imzalı bütün çocukların hep birlikte',
    opensOn: '2027-12-31',
    url: 'https://hayalhanem.com/m/' + 'a'.repeat(22),
  });
  expect(file).toContain('DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101\r\n');
  expect(file.replace(/\r\n /g, '')).toContain('SUMMARY:Dilara\\, Ömer\\; ve şu');
  for (const line of file.split('\r\n'))
    expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
});
