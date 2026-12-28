import { addDays } from '@hayalhanem/shared';

/** iCalendar metninde özel anlamı olan karakterler */
const escape = (text: string) =>
  text.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\s+/g, ' ');

/** Satır en fazla 75 bayt olabilir; devamı boşlukla başlayan yeni satıra geçer */
function fold(line: string): string {
  const lines: string[] = [];
  let current = '';
  for (const char of line) {
    if (Buffer.byteLength(current + char) > 73) {
      lines.push(current);
      current = '';
    }
    current += char;
  }
  return [...lines, current].join('\r\n ');
}

/** Mektubun açılacağı günü, sabah 9'da uyaran tüm günlük etkinlik olarak verir. */
export function giftCalendar(letter: {
  id: string;
  from: string;
  opensOn: string;
  url: string;
}): string {
  const day = (date: string) => date.replace(/-/g, '');
  const title = escape(`${letter.from} sana bir mektup yazdı`);
  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//HayalHanem//TR',
      'BEGIN:VEVENT',
      `UID:${letter.id}@hayalhanem`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
      `DTSTART;VALUE=DATE:${day(letter.opensOn)}`,
      `DTEND;VALUE=DATE:${day(addDays(letter.opensOn, 1))}`,
      `SUMMARY:${title}`,
      `DESCRIPTION:Mühürlü mektup bugün açılıyor: ${letter.url}`,
      `URL:${letter.url}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${title}`,
      'TRIGGER:PT9H',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ]
      .map(fold)
      .join('\r\n') + '\r\n'
  );
}
