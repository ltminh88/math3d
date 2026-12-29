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

  // Places whose floor is 10 always deal small = 10, so without care nearly
  // half the tier 2 and 3 stories divide by 10 and the tables go unpractised.
  it('the smaller quantity is spread over the tables at tiers 2 and 3', () => {
    const cases = [
      ['wp-times-compare', wpTimesCompare, 2, 448],
      ['wp-times-compare', wpTimesCompare, 3, 514],
      ['wp-difference-compare', wpDifferenceCompare, 3, 514],
    ] as const;
    for (const [skill, generate, tier, fewest] of cases) {
      const smalls = new Map<number, number>();
      const factors = new Map<number, number>();
      const seen = new Set<string>();
      for (let seed = 1; seed <= 6000; seed++) {
        const item = generate(mulberry32(seed), tier);
        const small = Number(item.story.params?.small);
        const big = Number(item.story.params?.big);
        smalls.set(small, (smalls.get(small) ?? 0) + 1);
        factors.set(big / small, (factors.get(big / small) ?? 0) + 1);
        if (seed <= 2000) seen.add(`${item.story.key} ${JSON.stringify(item.story.params)}`);
      }
      const share = (counts: Map<number, number>, value: number): number =>
        ((counts.get(value) ?? 0) / 6000) * 100;
      expect(share(smalls, 10), `${skill} tier ${tier}: small 10`).toBeLessThanOrEqual(30);
      for (let small = 3; small <= 9; small++)
        expect(
          share(smalls, small),
          `${skill} tier ${tier}: small ${small}`,
        ).toBeGreaterThanOrEqual(4);
      for (let n = 2; n <= 9; n++)
        expect(share(factors, n), `${skill} tier ${tier}: factor ${n}`).toBeGreaterThanOrEqual(2);
      expect(
        seen.size,
        `${skill} tier ${tier}: ${seen.size} different stories`,
      ).toBeGreaterThanOrEqual(fewest);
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
