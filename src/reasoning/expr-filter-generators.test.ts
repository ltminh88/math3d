// Filtering expressions by a threshold: at the top tier each expression
// skill also asks which of four expressions pass a threshold, so the child
// works out every value and compares. Lower tiers keep their other forms.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningItemForSkill } from './reasoning-item-for-skill';
import { evalExpr } from './reasoning-test-oracles';

const SEEDS = 20000;

for (const skill of ['expr-order', 'expr-brackets'] as const)
  describe(`${skill}: filter by threshold`, () => {
    it('never appears below the top tier', () => {
      for (const tier of [1, 2] as SkillTier[])
        for (let seed = 0; seed < 2000; seed++) {
          const item = reasoningItemForSkill(skill, mulberry32(seed), tier);
          expect(item.story.key).not.toBe('exprFilterStory');
        }
    });

    it('four expressions, a threshold none of them equals, some pass and some fail', () => {
      let filters = 0;
      let greater = 0;
      let smaller = 0;
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = reasoningItemForSkill(skill, mulberry32(seed), 3);
        if (item.story.key !== 'exprFilterStory') continue;
        filters++;
        const where = `${skill} #${seed}`;
        expect(item.steps, where).toHaveLength(1);
        const step = item.steps[0];
        if (step?.kind !== 'multi') throw new Error(`${where}: expected a multi step`);
        const key = step.prompt.key;
        expect(['exprFilterGreater', 'exprFilterSmaller'], where).toContain(key);
        if (key === 'exprFilterGreater') greater++;
        else smaller++;
        const x = Number(step.prompt.params?.x);
        expect(step.options, where).toHaveLength(4);
        const values = step.options.map((o) => {
          const text = String(o.label.params?.expr);
          if (skill === 'expr-order') expect(text, where).toMatch(/[×:]/);
          else expect(text, where).toContain('(');
          const v = evalExpr(text);
          expect(Number.isInteger(v) && v >= 0 && v <= 100, `${where}: ${text}`).toBe(true);
          expect(v, `${where}: ${text}`).not.toBe(x);
          expect(o.correct, `${where}: ${text} vs ${x}`).toBe(
            key === 'exprFilterGreater' ? v > x : v < x,
          );
          return v;
        });
        expect(new Set(values).size, where).toBe(4);
        const passing = step.options.filter((o) => o.correct).length;
        expect(passing, where).toBeGreaterThanOrEqual(1);
        expect(passing, where).toBeLessThanOrEqual(3);
      }
      expect(filters, skill).toBeGreaterThan(SEEDS / 8);
      expect(greater, skill).toBeGreaterThan(0);
      expect(smaller, skill).toBeGreaterThan(0);
    });
  });
