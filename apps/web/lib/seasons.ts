import type { Ground } from '../components/scene/Landscape';

/** Gece ışığında dört mevsimin toprağı. */
const SEASONS: Record<'kis' | 'bahar' | 'yaz' | 'guz', Ground> = {
  kis: { far: '#6F8BD6', mid: '#A9BCEB', near: '#DCE6FA', tree: '#16245F' },
  bahar: { far: '#2F6FA8', mid: '#2E8B7D', near: '#5DB58A', tree: '#0D4A4E' },
  yaz: { far: '#3B5BB8', mid: '#2C7A62', near: '#D9A93A', tree: '#0E4038' },
  guz: { far: '#4A4FA6', mid: '#A34A4A', near: '#D9793A', tree: '#3C1E45' },
};

/** @param month 0 = ocak */
export function seasonGround(month: number): Ground {
  if (month === 11 || month < 2) return SEASONS.kis;
  if (month < 5) return SEASONS.bahar;
  if (month < 8) return SEASONS.yaz;
  return SEASONS.guz;
}

/** Bugünden n ay sonrasının ayı (0–11) ve Türkçe adı. */
export function monthAfter(from: Date, months: number): { index: number; name: string } {
  const d = new Date(from.getFullYear(), from.getMonth() + months, 1);
  return { index: d.getMonth(), name: d.toLocaleDateString('tr-TR', { month: 'long' }) };
}
