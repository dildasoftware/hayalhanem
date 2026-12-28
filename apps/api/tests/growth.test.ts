import { MAX_STEPS, treeHeight, treeStage } from '@hayalhanem/shared';
import { UpdateStepSchema } from '../src/utils/validators';

describe('hayal ağacı', () => {
  it('her tamamlanan adımda uzar, gerçekleşince en uzun olur', () => {
    const heights = Array.from({ length: MAX_STEPS + 1 }, (_, i) => treeHeight(i));
    heights.forEach((h, i) => i && expect(h).toBeGreaterThan(heights[i - 1]));
    expect(treeHeight(0, true)).toBeGreaterThan(heights[MAX_STEPS]);
  });

  it('evreleri adım sayısından bulur', () => {
    expect([0, 1, 2, 5].map((n) => treeStage(n))).toEqual([
      'filiz',
      'fidan',
      'genc',
      'agac',
    ]);
    expect(treeStage(0, true)).toBe('cicekte');
  });

  it('boş adım güncellemesini reddeder', () => {
    expect(UpdateStepSchema.safeParse({}).success).toBe(false);
    expect(UpdateStepSchema.safeParse({ done: false }).success).toBe(true);
  });
});
