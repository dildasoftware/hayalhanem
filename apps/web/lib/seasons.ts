import type { Ground } from '../components/scene/Landscape';

export type Season = 'kis' | 'bahar' | 'yaz' | 'guz';
export const SEASONS: readonly Season[] = ['kis', 'bahar', 'yaz', 'guz'];

/** Gece ışığında dört mevsimin toprağı. */
export const SEASON_GROUND: Record<Season, Ground> = {
  kis: { far: '#6F8BD6', mid: '#A9BCEB', near: '#DCE6FA', tree: '#16245F' },
  bahar: { far: '#2F6FA8', mid: '#2E8B7D', near: '#5DB58A', tree: '#0D4A4E' },
  yaz: { far: '#3B5BB8', mid: '#2C7A62', near: '#D9A93A', tree: '#0E4038' },
  guz: { far: '#4A4FA6', mid: '#A34A4A', near: '#D9793A', tree: '#3C1E45' },
};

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

/** Günün saatine göre gök. Yazı beyaz olduğu için üst renk hep koyudur. */
export function skyAt(hour: number): { gradient: string; stars: number } {
  if (hour >= 5 && hour < 8) return { gradient: '#27409C, #F2B1A6', stars: 0.35 };
  if (hour >= 8 && hour < 17) return { gradient: '#1B4596, #6FA6DE', stars: 0 };
  if (hour >= 17 && hour < 20) return { gradient: '#1A2263, #D97C5C', stars: 0.6 };
  return { gradient: '#0D1546, #2F4FBE', stars: 0.8 };
}
