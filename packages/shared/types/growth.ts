/**
 * Hayal ağacının büyümesi. Tek kural burada: hem 3B bahçe hem yazılar bunu kullanır.
 * Büyüme yalnızca tamamlanan adım sayısına bakar; yeni adım eklemek ağacı küçültmez.
 */

export const MAX_STEPS = 12;

/** Hayale giden küçük adım */
export interface DreamStep {
  id: string;
  dream_id: string;
  title: string;
  done_at: string | null;
  created_at: string;
}

export type TreeStage = 'filiz' | 'fidan' | 'genc' | 'agac' | 'cicekte';

export const TREE_STAGE_LABELS: Record<TreeStage, string> = {
  filiz: 'Filiz',
  fidan: 'Fidan',
  genc: 'Genç ağaç',
  agac: 'Ağaç',
  cicekte: 'Çiçekte',
};

export function treeStage(done: number, fulfilled = false): TreeStage {
  if (fulfilled) return 'cicekte';
  if (done === 0) return 'filiz';
  if (done === 1) return 'fidan';
  return done < 5 ? 'genc' : 'agac';
}

/** Ağacın boyu (metre). İlk adımlar en çok büyütür, sonrası yavaşlar. */
export function treeHeight(done: number, fulfilled = false): number {
  if (fulfilled) return 7;
  if (done === 0) return 0.8;
  if (done === 1) return 1.5;
  return 2.4 + 3.8 * (1 - Math.pow(0.78, done - 1));
}
