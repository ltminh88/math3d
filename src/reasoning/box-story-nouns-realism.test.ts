// Blocking realism test for the stories that put things in boxes: nothing alive goes in a
// box, and neither do flowers or loose books. 3 tiers × 2000 seeds per skill, checked on the
// item the story names (so a new context with a wrong noun list fails here too).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningItemForSkill } from './reasoning-item-for-skill';

const SEEDS = 2000;
const TIERS: SkillTier[] = [1, 2, 3];

/** Things a child would really find packed in a box. */
const FITS_A_BOX = new Set([
  'i:marble',
  'i:candy',
  'i:ball',
  'i:apple',
  'i:orange',
  'i:cake',
  'i:banana',
  'i:mango',
  'i:pencil',
  'i:notebook',
  'i:eraser',
  'i:crayon',
]);

/** Story keys whose sentence packs the item into boxes. */
const BOX_STORIES: Record<string, readonly string[]> = {
  'wp-unit-then-times': ['wpUnitThenTimes', 'wpUnitThenTimesShop', 'wpUnitThenTimesStore'],
  'div-rem-floor': ['divRemFloor'],
};

describe('box stories name only things that fit a box', () => {
  for (const [skill, keys] of Object.entries(BOX_STORIES))
    for (const tier of TIERS)
      it(`${skill} tier ${tier}: ${SEEDS} seeds`, { timeout: 20000 }, () => {
        let stories = 0;
        const wrong = new Set<string>();
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = reasoningItemForSkill(skill, mulberry32(seed), tier);
          if (!keys.includes(item.story.key)) continue;
          stories++;
          const noun = String(item.story.params?.item);
          if (!FITS_A_BOX.has(noun)) wrong.add(`${item.story.key}: ${noun}`);
        }
        expect([...wrong].sort()).toEqual([]);
        expect(stories, `${skill} tier ${tier} box stories`).toBeGreaterThanOrEqual(300);
      });
});
