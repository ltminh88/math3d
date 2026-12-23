// The round-up question sends a class off by car. It used to take any divisor and any total: one
// question in two had cars for two or three children, and "100 children, 3 to a car" needed 34 cars.
import { expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { reasoningItemForSkill } from './reasoning-item-for-skill';

it('a trip goes in cars of four seats or more, twelve cars at most', () => {
  for (const tier of [1, 2, 3] as const) {
    const odd = new Set<string>();
    const drawn = new Set<string>();
    for (let seed = 1; seed <= 2000; seed++) {
      const { story, work } = reasoningItemForSkill('div-rem-ceil', mulberry32(seed), tier);
      const { total, per } = story.params as { total: number; per: number };
      drawn.add(`${total} : ${per}`);
      expect(work[1]).toBe(Math.ceil(total / per));
      if (per < 4 || Math.ceil(total / per) > 12) odd.add(`tier ${tier}: ${total} : ${per}`);
    }
    expect([...odd].slice(0, 8)).toEqual([]);
    expect(drawn.size).toBeGreaterThanOrEqual(40);
  }
});
