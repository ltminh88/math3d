// Large add/sub filter and bracket forms tests (Math plan Phase 3):
// filter-threshold (exactly two of four pass, never none or all; the
// threshold never equals any option's result; every wrong option names a
// bug) and bracket-expr (round thousands, in range, never negative; both
// bracket forms appear).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { PracticeItem } from '../practice/practice-scene';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { bracketExprLarge, filterThresholdLarge } from './add-sub-large-filter-generators';
import { RANGE_10000, RANGE_100000 } from './arithmetic-ranges';

const SKILLS = [
  { skill: 'add-4digit', maxSum: RANGE_10000, op: 'add' },
  { skill: 'sub-4digit', maxSum: RANGE_10000, op: 'sub' },
  { skill: 'add-5digit', maxSum: RANGE_100000, op: 'add' },
  { skill: 'sub-5digit', maxSum: RANGE_100000, op: 'sub' },
] as const;

const evalExpr = (expr: string): number => {
  const [a, op, b] = expr.split(' ');
  return op === '+' ? Number(a) + Number(b) : Number(a) - Number(b);
};

describe('filterThresholdLarge', () => {
  it('draws at T3 for all four skills, 500 seeds, exactly 2 of 4 pass, threshold never equals a result', () => {
    for (const { skill, maxSum, op } of SKILLS) {
      const gen = filterThresholdLarge(skill, maxSum, op);
      for (let seed = 0; seed < 500; seed++) {
        const item = gen(mulberry32(seed), 3) as PracticeItem;
        expect(item.story.key).toBe('filterThresholdStory');
        expect(item.steps).toHaveLength(1);
        const step = item.steps[0] as ReasoningStep & { kind: 'multi' };
        expect(step.kind).toBe('multi');
        expect(['filterGreater', 'filterSmaller']).toContain(step.prompt.key);
        const x = Number(step.prompt.params?.x);
        expect(step.options).toHaveLength(4);
        const labels = step.options.map((o) => String(o.label.params?.expr ?? ''));
        expect(new Set(labels).size).toBe(4);
        // The story shows the same four expressions, in the same order.
        for (let k = 1; k <= 4; k++) {
          expect(String(item.story.params?.[`expr${k}`] ?? '')).toBe(labels[k - 1]);
        }
        // Exactly the options whose result passes the threshold are correct.
        const greater = step.prompt.key === 'filterGreater';
        for (const o of step.options) {
          const result = evalExpr(String(o.label.params?.expr ?? ''));
          // The threshold never equals any option's result (R244) and no
          // result equals maxSum (R244 cap).
          expect(result).not.toBe(x);
          expect(result).toBeLessThan(maxSum);
          expect(o.correct).toBe(greater ? result > x : result < x);
          if (!o.correct) expect(o.misconception).toBeDefined();
        }
        // The threshold sits strictly between the 2nd and 3rd smallest
        // results, so exactly two of the four pass.
        const passing = step.options.filter((o) => o.correct).length;
        expect(passing).toBe(2);
      }
    }
  });
});

type NumberStep = ReasoningStep & { kind: 'number' };

describe('bracketExprLarge', () => {
  it('draws at T3 for both 5-digit skills, 500 seeds, round thousands', () => {
    for (const { skill, maxSum, op } of [
      { skill: 'add-5digit', maxSum: RANGE_100000, op: 'add' },
      { skill: 'sub-5digit', maxSum: RANGE_100000, op: 'sub' },
    ] as const) {
      const gen = bracketExprLarge(skill, maxSum, op);
      const seen = new Set<string>();
      for (let seed = 0; seed < 500; seed++) {
        const item = gen(mulberry32(seed), 3) as PracticeItem;
        expect(['bracketExprSub', 'bracketExprAdd']).toContain(item.story.key);
        seen.add(item.story.key);
        const { a, b, c } = item.story.params as { a: number; b: number; c: number };
        for (const n of [a, b, c]) {
          expect(n % 1000).toBe(0);
          expect(n).toBeGreaterThanOrEqual(10000);
          expect(n).toBeLessThan(maxSum);
        }
        expect(item.steps).toHaveLength(1);
        const step = item.steps[0] as NumberStep;
        expect(step.kind).toBe('number');
        const want = item.story.key === 'bracketExprSub' ? a - (b + c) : a - b + c;
        expect(step.answer).toBe(want);
        expect(step.answer).toBeGreaterThanOrEqual(0);
        expect(step.answer).toBeLessThan(maxSum);
      }
      expect(seen.has('bracketExprSub')).toBe(true);
      expect(seen.has('bracketExprAdd')).toBe(true);
    }
  });

  it('refuses 4-digit skills', () => {
    expect(() => bracketExprLarge('add-4digit', RANGE_10000, 'add')(mulberry32(0), 3)).toThrow(
      /5-digit/,
    );
  });
});
