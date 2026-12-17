// Choosing two jugs of water that pour exactly the amount asked for:
// the jugs are real measuring-jug sizes, and among the four jugs shown
// exactly one pair makes the amount, so the child is never marked wrong
// for a pair that also works.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { measurementItemForSkill } from './measurement-item-for-skill';
import { JUG_SIZES } from './volume-pick-jugs';

const items = (tier: SkillTier, seeds: number) =>
  Array.from({ length: seeds }, (_, s) =>
    measurementItemForSkill('meas-ml-calc', mulberry32(s), tier),
  ).filter((i) => i.story.key === 'mlPickJugs');

describe('picking two jugs to pour an exact amount', () => {
  it('appears at tier 3 and never below it', () => {
    expect(items(3, 2000).length).toBeGreaterThan(100);
    expect(items(1, 2000)).toHaveLength(0);
    expect(items(2, 2000)).toHaveLength(0);
  });

  it('shows four real jug sizes with exactly one pair that makes the amount', () => {
    const drawn = items(3, 4000);
    expect(drawn.length).toBeGreaterThan(0);
    const amounts = new Set<number>();
    for (const item of drawn) {
      const x = Number(item.story.params?.x);
      amounts.add(x);
      expect(x).toBeGreaterThanOrEqual(150);
      expect(x).toBeLessThanOrEqual(1000);
      const step = item.steps[0];
      if (step?.kind !== 'multi') throw new Error('needs a multi step');
      expect(item.steps).toHaveLength(1);
      expect(step.options).toHaveLength(4);
      const sizes = step.options.map((o) => Number(o.label.params?.n));
      for (const o of step.options) expect(o.label.key).toBe('q_ml');
      for (const n of sizes) expect(JUG_SIZES).toContain(n);
      expect(new Set(sizes).size).toBe(4);
      // No single jug already holds the amount: pouring it would take
      // one jug, not the two the question asks for.
      expect(sizes).not.toContain(x);
      const pairs: number[][] = [];
      for (let a = 0; a < 4; a++)
        for (let b = a + 1; b < 4; b++)
          if ((sizes[a] as number) + (sizes[b] as number) === x) pairs.push([a, b]);
      expect(pairs, `pairs making ${x} ml from ${sizes.join(', ')}`).toHaveLength(1);
      const correct = step.options.filter((o) => o.correct);
      expect(correct).toHaveLength(2);
      expect(correct.reduce((s, o) => s + Number(o.label.params?.n), 0)).toBe(x);
      expect(item.unit).toBe('ml');
      // The empty litre jug gives nothing away.
      expect(item.scene).toMatchObject({ kind: 'jug', capacity: 1000, level: 0 });
    }
    // The amount asked for really varies, it is not one memorised pair.
    expect(amounts.size).toBeGreaterThanOrEqual(8);
  });
});
