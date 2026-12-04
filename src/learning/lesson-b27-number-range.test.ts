// B27 ("giảm một số đi một số lần") works with numbers up to 100. 3-digit division is
// only taught in B37, so no skill B27 plans may draw it, at any tier.
import { describe, expect, it } from 'vitest';
import { itemForSkill } from '../practice/item-for-skill';
import { numbersOfItem } from '../reasoning/reasoning-test-oracles';
import { skillsOfLesson } from './kntt-lesson-index';
import { mulberry32 } from './seeded-rng';
import type { SkillTier } from './skill-tiers';

const SEEDS = 500;

describe('B27 number range', () => {
  const skills = skillsOfLesson(27)
    .filter((k) => k.startsWith('sk:'))
    .map((k) => k.slice(3));

  it('plans the giảm skill from times-more-vs-times, not the B37 div-reduce-times', () => {
    expect(skills).toContain('times-more-vs-times');
    expect(skills).not.toContain('div-reduce-times');
  });

  for (const tier of [1, 2, 3] as SkillTier[])
    it(`T${tier}: no planned skill shows a number above 100 (no 3-digit division)`, () => {
      expect(skills.length).toBeGreaterThan(0);
      for (const id of skills)
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = itemForSkill(id, mulberry32(seed), tier);
          const big = numbersOfItem(item).filter((v) => v > 100);
          expect(big, `${id} t${tier} #${seed} ${item.story.key}`).toEqual([]);
        }
    });
});
