// The tries budget grows with the distinct candidates met: with one fresh
// question left in a pool of 18, 40 or 72, a fixed 64 tries misses it a few
// percent of the time; ten tries per distinct candidate seen does not.
import { describe, expect, it } from 'vitest';
import { drawFresh } from './fresh-draw';
import { mulberry32 } from './seeded-rng';

describe('drawFresh triesPerDifferent', () => {
  it.each([18, 40, 72])(
    'pool of %i with one fresh left: 300 seeds all draw the fresh one',
    (poolSize) => {
      const seen = Array.from({ length: poolSize - 1 }, (_, i) => i);
      for (let seed = 0; seed < 300; seed++) {
        const rng = mulberry32(seed);
        const item = drawFresh(
          () => Math.floor(rng() * poolSize),
          (n) => n,
          seen,
          64,
          10,
        );
        expect(item, `pool ${poolSize} seed ${seed}`).toBe(poolSize - 1);
      }
    },
  );
});
