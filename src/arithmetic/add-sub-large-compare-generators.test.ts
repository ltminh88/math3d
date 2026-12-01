// Large add/sub compare forms tests (Math plan Phase 2): compare-results
// (exactly one correct sign, equal on purpose sometimes, every wrong
// option names a misconception) and pick-extreme (exactly one correct
// result, the asked extreme of the shown expressions, all options
// distinct).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { PracticeItem } from '../practice/practice-scene';
import type { ChoiceOption, ReasoningStep } from '../reasoning/reasoning-types';
import { compareResultsLarge, pickExtremeLarge } from './add-sub-large-compare-generators';
import { RANGE_10000, RANGE_100000 } from './arithmetic-ranges';

const SKILLS = [
  { skill: 'add-4digit', maxSum: RANGE_10000, op: 'add' },
  { skill: 'sub-4digit', maxSum: RANGE_10000, op: 'sub' },
  { skill: 'add-5digit', maxSum: RANGE_100000, op: 'add' },
  { skill: 'sub-5digit', maxSum: RANGE_100000, op: 'sub' },
] as const;

type ChoiceStep = ReasoningStep & { kind: 'choice' };

const choiceStep = (item: PracticeItem): ChoiceStep => {
  expect(item.steps).toHaveLength(1);
  const step = item.steps[0] as ChoiceStep;
  expect(step.kind).toBe('choice');
  return step;
};

const checkOneCorrectDistinct = (step: ChoiceStep): ChoiceOption => {
  const correct = step.options.filter((o) => o.correct);
  expect(correct).toHaveLength(1);
  const labels = step.options.map((o) => JSON.stringify(o.label));
  expect(new Set(labels).size).toBe(labels.length);
  for (const o of step.options) {
    if (!o.correct) expect(o.misconception).toBeDefined();
  }
  const [only] = correct;
  if (!only) throw new Error('no correct option');
  return only;
};

describe('compareResultsLarge', () => {
  it('draws at T2+ for all four skills, 500 seeds, without throwing', () => {
    for (const { skill, maxSum, op } of SKILLS) {
      const gen = compareResultsLarge(skill, maxSum, op);
      let equal = 0;
      for (const tier of [2, 3] as const) {
        for (let seed = 0; seed < 500; seed++) {
          const item = gen(mulberry32(seed), tier) as PracticeItem;
          expect(item.story.key).toBe('compareResults');
          const { a, b, c, d } = item.story.params as {
            a: number;
            b: number;
            c: number;
            d: number;
          };
          const left = op === 'add' ? a + b : a - b;
          const right = op === 'add' ? c + d : c - d;
          expect(left).toBeGreaterThanOrEqual(0);
          expect(right).toBeGreaterThanOrEqual(0);
          expect(left).toBeLessThanOrEqual(maxSum);
          expect(right).toBeLessThanOrEqual(maxSum);
          const step = choiceStep(item);
          expect(step.options).toHaveLength(3);
          const correct = checkOneCorrectDistinct(step);
          const want = left < right ? 'cmpLt' : left === right ? 'cmpEq' : 'cmpGt';
          expect(correct.label.key).toBe(want);
          if (left === right) equal++;
        }
      }
      // Equal on purpose 1 in 4 draws: it shows up over 1000 draws.
      expect(equal).toBeGreaterThan(0);
    }
  });
});

describe('pickExtremeLarge', () => {
  it('draws at T2+ for all four skills, 500 seeds, without throwing', () => {
    for (const { skill, maxSum, op } of SKILLS) {
      const gen = pickExtremeLarge(skill, maxSum, op);
      for (const tier of [2, 3] as const) {
        for (let seed = 0; seed < 500; seed++) {
          const item = gen(mulberry32(seed), tier) as PracticeItem;
          expect(item.story.key).toBe(tier === 3 ? 'pickExtreme4' : 'wpCompareLarge');
          const params = item.story.params as Record<string, string>;
          const exprs = [params.expr1, params.expr2, params.expr3, params.expr4].filter(
            (e): e is string => typeof e === 'string',
          );
          expect(exprs).toHaveLength(tier === 3 ? 4 : 3);
          const results = exprs.map((e) => {
            const [x, , y] = e.split(' ');
            const a = Number(x);
            const b = Number(y);
            return op === 'add' ? a + b : a - b;
          });
          expect(new Set(results).size).toBe(results.length);
          const step = choiceStep(item);
          const correct = checkOneCorrectDistinct(step);
          const want =
            step.prompt.key === 'askMaxResult' ? Math.max(...results) : Math.min(...results);
          expect(step.prompt.key === 'askMaxResult' || step.prompt.key === 'askMinResult').toBe(
            true,
          );
          expect(correct.label.key).toBe('num');
          expect((correct.label.params as { n: number }).n).toBe(want);
          expect(step.options.length).toBeGreaterThanOrEqual(3);
          expect(step.options.length).toBeLessThanOrEqual(4);
        }
      }
    }
  });
});
