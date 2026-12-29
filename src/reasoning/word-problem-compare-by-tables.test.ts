// "Gấp mấy lần" is answered from the multiplication tables, so the smaller
// quantity it divides by stays within the tables (at most 10) at every tier.
// A story that only asks "hơn bao nhiêu" keeps its wider range.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { wpDifferenceCompare, wpTimesCompare } from './word-problem-compare-generators';

const SKILLS = [
  ['wp-times-compare', wpTimesCompare],
  ['wp-difference-compare', wpDifferenceCompare],
] as const;
const TIERS: readonly SkillTier[] = [1, 2, 3];

describe('compare stories divide only by the tables', () => {
  it('the smaller quantity is at most 10 whenever a step asks how many times', () => {
    for (const [skill, generate] of SKILLS)
      for (const tier of TIERS)
        for (let seed = 1; seed <= 3000; seed++) {
          const item = generate(mulberry32(seed), tier);
          const asksTimes = item.steps.some((step) => step.prompt.key.startsWith('askTimes'));
          if (!asksTimes) continue;
          const small = Number(item.story.params?.small);
          expect(small, `${skill} tier ${tier} seed ${seed}`).toBeLessThanOrEqual(10);
        }
  }, 60000);

  it('each tier still deals at least 60 different stories in 2000 draws', () => {
    for (const [skill, generate] of SKILLS)
      for (const tier of TIERS) {
        const seen = new Set<string>();
        for (let seed = 1; seed <= 2000; seed++) {
          const item = generate(mulberry32(seed), tier);
          seen.add(`${item.story.key} ${JSON.stringify(item.story.params)}`);
        }
        expect(
          seen.size,
          `${skill} tier ${tier}: ${seen.size} different stories`,
        ).toBeGreaterThanOrEqual(60);
      }
  }, 60000);
});
