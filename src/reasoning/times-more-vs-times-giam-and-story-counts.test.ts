// times-more-vs-times carries both halves of B24/B27: gấp and giảm one step, the
// thêm–gấp and bớt–giảm contrasts. Stories about one child's things stay at counts a
// child could own (≤ 40); the bare "Gấp a lên n lần" / "Giảm a đi n lần" keep ≤ 100.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { skillEntry } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningItemForSkill } from './reasoning-item-for-skill';
import type { ReasoningItem } from './reasoning-types';
import { contrastValues, pickContrastPair } from './times-reduce-contrast';

const ID = 'times-more-vs-times';
const SEEDS = 2000;
const STORY_MAX = 40;
const draw = (seed: number, tier: SkillTier): ReasoningItem =>
  reasoningItemForSkill(ID, mulberry32(seed), tier);
const p = (item: ReasoningItem, k: string): number => Number(item.story.params?.[k]);
const answerOf = (item: ReasoningItem): number => {
  const step = item.steps[0];
  if (step?.kind !== 'number') throw new Error('expected a number step');
  return step.answer;
};

describe('times-more-vs-times: giảm forms and believable story counts', () => {
  it('is linked to B24 and B27', () => {
    expect(skillEntry(ID)?.lessons).toEqual([{ book: 1, n: [24, 27] }]);
  });

  for (const tier of [1, 2, 3] as SkillTier[])
    it(`T${tier}: story start and result ≤ ${STORY_MAX}; giảm is exact; both contrasts drawn`, () => {
      const keys = new Set<string>();
      const contrasts = new Set<string>();
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = draw(seed, tier);
        const key = item.story.key;
        const where = `t${tier} #${seed} ${key}`;
        keys.add(key);
        if (key === 'gapStory' || key === 'giamStory') {
          expect(p(item, 'a'), where).toBeLessThanOrEqual(STORY_MAX);
          expect(answerOf(item), where).toBeLessThanOrEqual(STORY_MAX);
        }
        if (key === 'giamBare' || key === 'giamStory') {
          const [a, n] = [p(item, 'a'), p(item, 'n')];
          expect(a % n, where).toBe(0);
          expect(answerOf(item), where).toBe(a / n);
          expect(answerOf(item), where).toBeGreaterThanOrEqual(2);
          expect(a, where).toBeLessThanOrEqual(100);
        }
        if (key === 'contrastStart')
          contrasts.add(
            item.steps
              .map((s) => s.prompt.key)
              .sort()
              .join('+'),
          );
      }
      for (const k of ['gapBare', 'gapStory', 'giamBare', 'giamStory'])
        expect(keys, `t${tier} ${k}`).toContain(k);
      const want = tier === 1 ? [] : ['askBotN+askGiamN', 'askGapN+askThemN'];
      expect([...contrasts].sort()).toEqual(want);
    });

  it('the bare forms still reach past 40 (the cap is for stories only)', () => {
    let big = 0;
    for (let seed = 0; seed < SEEDS; seed++) {
      const item = draw(seed, 2);
      if (item.story.key === 'gapBare' && answerOf(item) > STORY_MAX) big++;
      if (item.story.key === 'giamBare' && p(item, 'a') > STORY_MAX) big++;
    }
    expect(big).toBeGreaterThan(0);
  });

  it('the contrast pool uses every k ≤ ⌊100 / n²⌋: 43 (a, n) pairs, all numbers 1–100', () => {
    const pairs = new Set<string>();
    const rng = mulberry32(5);
    for (let i = 0; i < 20000; i++) {
      const [a, n] = pickContrastPair(rng, [2, 3, 4, 5, 6, 7, 8, 9]);
      for (const v of Object.values(contrastValues(a, n))) {
        expect(Number.isInteger(v) && v >= 1 && v <= 100, `${a}, ${n}: ${v}`).toBe(true);
      }
      pairs.add(`${a},${n}`);
    }
    expect(pairs).toContain('50,2');
    expect(pairs.size).toBe(43);
  });
});
