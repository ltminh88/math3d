// Tier 1 of fraction-wp follows the division tables lesson, so the share it
// asks for (the quotient) stays within the tables: at most 10. Higher tiers
// keep their wider range, and a class story still holds 24–40 children.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { fractionWp } from './fraction-set-generators';

describe('fraction-wp tier 1 divides only by the tables', () => {
  it('the share asked for is at most 10, and a class still holds 24 to 40', () => {
    for (let seed = 1; seed <= 3000; seed++) {
      const item = fractionWp(mulberry32(seed), 1);
      const step = item.steps[0];
      const answer = step?.kind === 'number' ? step.answer : Number.NaN;
      expect(answer, `seed ${seed} (${item.story.key})`).toBeLessThanOrEqual(10);
      if (item.story.key === 'wpClass') {
        const count = Number(item.story.params?.count);
        expect(count, `seed ${seed} class size`).toBeGreaterThanOrEqual(24);
        expect(count, `seed ${seed} class size`).toBeLessThanOrEqual(40);
      }
    }
  }, 60000);
});
