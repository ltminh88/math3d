// Block 4 keeps its one rule: no column carries or borrows, at any tier, and the
// word problems stay stories a child could meet.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { grade1ItemForSkill } from '../grade1-item-for-skill';
import { renderGrade1Prompt } from '../grade1-words';

const SKILLS = ['g1-add-100', 'g1-subtract-100', 'g1-column-sums', 'g1-word-problems-100'];

describe('block 4, add and subtract to one hundred', () => {
  it('never carries or borrows a column', () => {
    for (const id of SKILLS)
      for (const tier of [1, 2, 3] as const)
        for (let seed = 1; seed <= 300; seed++) {
          const item = grade1ItemForSkill(id, mulberry32(seed), tier);
          const [a, b] = [Number(item.story.params?.a), Number(item.story.params?.b)];
          const adding = item.numbers?.includes('+') ?? false;
          if (adding) {
            expect(Math.floor(a / 10) + Math.floor(b / 10), `${id} ${a}+${b}`).toBeLessThanOrEqual(
              9,
            );
            expect((a % 10) + (b % 10), `${id} ${a}+${b}`).toBeLessThanOrEqual(9);
          } else {
            expect(Math.floor(a / 10), `${id} ${a}-${b}`).toBeGreaterThanOrEqual(
              Math.floor(b / 10),
            );
            expect(a % 10, `${id} ${a}-${b}`).toBeGreaterThanOrEqual(b % 10);
          }
          expect(item.sum, id).toBeUndefined();
          expect(item.numbers, id).toBeDefined();
        }
  });

  it('types the column answer ones first, bundles beside it at tier 1', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const item = grade1ItemForSkill('g1-column-sums', mulberry32(seed), 1);
      expect(item.steps).toHaveLength(2);
      expect(item.scene?.kind).toBe('g1-bundles');
    }
  });

  it('keeps word problems within seventy characters and true to life', () => {
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 300; seed++) {
        const item = grade1ItemForSkill('g1-word-problems-100', mulberry32(seed), tier);
        expect(renderGrade1Prompt(item.story).length).toBeLessThanOrEqual(70);
        const [a, b] = [Number(item.story.params?.a), Number(item.story.params?.b)];
        if (item.story.key.startsWith('age')) {
          expect(a).toBeLessThanOrEqual(19);
          expect(b).toBeLessThanOrEqual(19);
        }
        if (item.story.key.startsWith('class')) expect(a).toBeLessThanOrEqual(49);
      }
  });
});
