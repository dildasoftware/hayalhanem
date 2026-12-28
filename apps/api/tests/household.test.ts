import { canSeeLetter, isLetterOpen, readablePages } from '@hayalhanem/shared';

const pages = [
  { user_id: 'anne', content: 'gizli' },
  { user_id: 'ben', content: 'benim' },
];

test('mektup günü gelmeden kimse başkasının sayfasını göremez', () => {
  expect(readablePages(pages, 'ben', false)).toEqual([pages[1]]);
  expect(readablePages(pages, 'yazmayan', false)).toEqual([]);
  expect(readablePages(pages, 'yazmayan', true)).toHaveLength(2);
});

test('mektup açılış gününün başında açılır', () => {
  expect(isLetterOpen('2027-03-09', '2027-03-08')).toBe(false);
  expect(isLetterOpen('2027-03-09', '2027-03-09')).toBe(true);
});

test('sonradan katılan, gelmeden önce açılmış mektubu görmez', () => {
  expect(canSeeLetter('2027-03-09', '2027-03-10')).toBe(false);
  expect(canSeeLetter('2027-03-09', '2027-03-09')).toBe(false);
  expect(canSeeLetter('2027-03-09', '2027-03-08')).toBe(true);
});
