// Where Bear and the baskets stand: two rows of five where there is room, one long row on a phone.
import { describe, expect, it } from 'vitest';
import { tableLayout } from './forest-layout';

describe('the packing table', () => {
  it('puts the sixth basket in front of the first five on a large screen', () => {
    const { centers } = tableLayout('pack', 10);
    expect(new Set(centers.map(({ z }) => z)).size).toBe(2);
    expect(centers[5]?.x).toBe(centers[0]?.x);
    expect(centers[5]?.z).toBeGreaterThan(centers[0]?.z ?? 0);
  });

  for (const baskets of [6, 8, 10])
    it(`has one row for ${baskets} baskets on a phone, Bear beside it, all of it in the middle`, () => {
      const { centers, bear, halfWidth } = tableLayout('pack', baskets, true);
      expect(centers).toHaveLength(baskets);
      expect(new Set(centers.map(({ z }) => z)).size).toBe(1);
      const xs = [bear, ...centers].map(({ x }) => x);
      for (const [i, x] of xs.slice(1).entries()) expect(x - (xs[i] ?? 0)).toBeGreaterThan(1.5);
      // Bear is 1.8 wide; the count above the last basket is wider than the basket.
      expect((xs[0] ?? 0) - 0.9).toBeCloseTo(-halfWidth, 5);
      expect((xs.at(-1) ?? 0) + 0.8).toBeCloseTo(halfWidth, 5);
    });

  it('is the same on every screen for five baskets or fewer, and for friends', () => {
    expect(tableLayout('pack', 5, true)).toEqual(tableLayout('pack', 5));
    expect(tableLayout('share', 5, true)).toEqual(tableLayout('share', 5));
  });
});
