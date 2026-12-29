// Two hundred grade-1 term tests in a row, drawn the way a real run draws:
// plan the slots, then draw each question with drawRunItem at the slot tier,
// avoiding the previous test through the real last-run scope. No question
// may repeat the test before it and no test may repeat a skill, even though
// slots 9-10 draw from pools overlapping the earlier slots.
import { describe, expect, it } from 'vitest';
import { itemFingerprint } from '../practice/item-fingerprint';
import { drawRunItem } from '../practice/run-item-draw';
import { createLastRunItems } from './last-run-items';
import { mulberry32 } from './seeded-rng';
import { GRADE1_TERM_TEST_SLOTS } from './term-test-grade1-slots';
import { planTermTest } from './term-test-plan';

describe('grade-1 term test, 200 tests in a row', () => {
  it('never repeats a question from the test before or a skill within a test', () => {
    const lastRun = createLastRunItems(null);
    let previousFingerprints: readonly number[] = [];
    for (let test = 0; test < 200; test++) {
      const rng = mulberry32(20261229 + test);
      const { keys, tiers } = planTermTest(GRADE1_TERM_TEST_SLOTS, rng);
      const run = lastRun.begin('sim:term-test-grade1');
      expect(run.previous).toEqual(previousFingerprints);
      const shown: number[] = [];
      const skillIds = keys.map((key) => key.slice(3));
      expect(new Set(skillIds).size).toBe(10);
      keys.forEach((key, i) => {
        const tier = tiers[i];
        if (tier === undefined) throw new Error(`missing tier at slot ${i}`);
        const item = drawRunItem(key.slice(3), rng, tier, [], run.previous, shown);
        expect(item.skillId).toBe(key.slice(3));
        expect(item.tier).toBe(tier);
        const fp = itemFingerprint(item);
        expect(previousFingerprints, `test ${test} slot ${i}`).not.toContain(fp);
        expect(shown, `test ${test} slot ${i}`).not.toContain(fp);
        shown.push(fp);
        run.record(fp);
      });
      previousFingerprints = shown;
    }
  });
});
