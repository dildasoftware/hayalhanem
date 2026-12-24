export type Season = 'kis' | 'bahar' | 'yaz' | 'guz';

/** @param month 0 = ocak */
export function seasonOf(month: number): Season {
  if (month === 11 || month < 2) return 'kis';
  if (month < 5) return 'bahar';
  if (month < 8) return 'yaz';
  return 'guz';
}

/** Bugünden n ay sonrasının ayı (0–11) ve Türkçe adı. */
export function monthAfter(from: Date, months: number): { index: number; name: string } {
  const d = new Date(from.getFullYear(), from.getMonth() + months, 1);
  return { index: d.getMonth(), name: d.toLocaleDateString('tr-TR', { month: 'long' }) };
}

export type Hour = 'gece' | 'seher' | 'gunduz' | 'aksam';

/** @param h 0-23, İstanbul saati */
export function hourAt(h: number): Hour {
  if (h >= 5 && h < 8) return 'seher';
  if (h >= 8 && h < 17) return 'gunduz';
  if (h >= 17 && h < 20) return 'aksam';
  return 'gece';
}
