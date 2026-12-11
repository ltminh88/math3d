// Blocking realism test for the fraction word problems: a child only eats food, and no more
// than three of anything at once, and nothing alive is put in a box. 3 tiers × 2000 seeds, checked on the item the story names.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { fractionItemForSkill } from './fraction-item-for-skill';

const SEEDS = 2000;
const TIERS: SkillTier[] = [1, 2, 3];

const FOOD = new Set(['i:candy', 'i:apple', 'i:orange', 'i:banana', 'i:mango', 'i:cake']);
const ALIVE = new Set(['i:fish', 'i:chicken']);

describe('fraction word problems name things that fit the story', () => {
  for (const tier of TIERS)
    it(`fraction-wp tier ${tier}: ${SEEDS} seeds`, { timeout: 20000 }, () => {
      let eaten = 0;
      let packed = 0;
      const wrong = new Set<string>();
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = fractionItemForSkill('fraction-wp', mulberry32(seed), tier);
        const noun = String(item.story.params?.item);
        if (item.story.key === 'wpEat') {
          eaten++;
          if (!FOOD.has(noun)) wrong.add(`wpEat: ${noun}`);
          const eatenAtOnce = Number(item.story.params?.count) / Number(item.story.params?.n);
          if (eatenAtOnce > 3) wrong.add(`wpEat: one child eats ${eatenAtOnce}`);
        }
        if (item.story.key === 'wpPack') {
          packed++;
          if (ALIVE.has(noun)) wrong.add(`wpPack: ${noun}`);
        }
      }
      expect([...wrong].sort()).toEqual([]);
      expect(eaten, `tier ${tier} eat stories`).toBeGreaterThanOrEqual(200);
      expect(packed, `tier ${tier} pack stories`).toBeGreaterThanOrEqual(200);
    });
});
