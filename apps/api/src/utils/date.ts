/**
 * @module utils/date
 * Saat dilimine duyarlı tarih yardımcıları.
 */

/**
 * Verilen anın, belirtilen saat dilimindeki takvim gününü YYYY-MM-DD olarak döner.
 * toISOString() UTC gününü verir; İstanbul'da 00:00–03:00 arası bu bir önceki gündür.
 */
export function calendarDate(timeZone: string, at: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Türkçe uzun tarih: "24 Aralık 2026" */
export function formatDateTr(value: string | Date, timeZone: string): string {
  return new Date(value).toLocaleDateString('tr-TR', {
    timeZone,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/** İki tarih arasını okunur süreye çevirir: "12 gün", "5 ay", "1 yıl 2 ay" */
export function formatDurationTr(from: string | Date, to: string | Date): string {
  const days = Math.max(
    0,
    Math.floor((new Date(to).getTime() - new Date(from).getTime()) / 86_400_000),
  );
  if (days < 1) return '1 günden kısa';
  if (days < 30) return `${days} gün`;
  const months = Math.max(1, Math.round(days / 30.44));
  if (months < 12) return `${months} ay`;
  const rest = months % 12;
  const years = Math.floor(months / 12);
  return rest ? `${years} yıl ${rest} ay` : `${years} yıl`;
}
