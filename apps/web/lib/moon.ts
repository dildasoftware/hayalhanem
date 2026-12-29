import { toHijri } from '@hayalhanem/shared';

const SYNODIC = 29.53;

/** Mektubun bekleme süresi (ay; 0 = bir hafta) → simgesindeki ay. Süre uzadıkça dolar. */
export const WAIT_PHASE: Record<number, number> = { 0: 0.08, 1: 0.15, 3: 0.25, 6: 0.36, 12: 0.5 };

/**
 * Hicri aylar hilalle başladığı için hicri gün, ayın evresini verir.
 * @returns 0 = yeni ay, 0.5 = dolunay, 1 = yeni ay
 */
export function phaseOf(date: string): number {
  return Math.min(toHijri(date).day / SYNODIC, 0.99);
}

/** Evrenin adı */
export function phaseName(phase: number): string {
  if (phase < 0.04 || phase > 0.97) return 'Yeni ay';
  if (phase < 0.21) return 'Hilal';
  if (phase < 0.29) return 'İlk dördün';
  if (phase < 0.46) return 'Büyüyen ay';
  if (phase < 0.54) return 'Dolunay';
  if (phase < 0.71) return 'Küçülen ay';
  if (phase < 0.79) return 'Son dördün';
  return 'Son hilal';
}

/**
 * Ayın aydınlık yüzünün SVG yolu (merkez 0,0).
 * Kuzey yarımkürede büyüyen ay sağdan, küçülen ay soldan aydınlanır.
 */
export function moonPath(phase: number, r: number): string {
  const waning = phase > 0.5;
  const p = waning ? 1 - phase : phase;
  const rx = Math.abs(Math.cos(2 * Math.PI * p)) * r;
  const outer = waning ? 0 : 1;
  // Hilalde gölge sınırı aydınlık tarafa, şişkin ayda karanlık tarafa kavislenir
  const inner = p < 0.25 ? 1 - outer : outer;
  return `M0 ${-r}A${r} ${r} 0 0 ${outer} 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${inner} 0 ${-r}Z`;
}
