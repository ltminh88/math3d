// Large add/sub mental forms tests (Math plan Phase 2): mental-round
// (round operands, in range, never negative) and three-sum (one pair
// sums to a round number, result in range, never negative).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { PracticeItem } from '../practice/practice-scene';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { mentalRoundLarge, threeSumLarge } from './add-sub-large-mental-generators';
import { RANGE_10000, RANGE_100000 } from './arithmetic-ranges';

const SKILLS = [
  { skill: 'add-4digit', maxSum: RANGE_10000, op: 'add' },
  { skill: 'sub-4digit', maxSum: RANGE_10000, op: 'sub' },
  { skill: 'add-5digit', maxSum: RANGE_100000, op: 'add' },
  { skill: 'sub-5digit', maxSum: RANGE_100000, op: 'sub' },
] as const;

type NumberStep = ReasoningStep & { kind: 'number' };

const numberAnswer = (item: PracticeItem): number => {
  expect(item.steps).toHaveLength(1);
  const step = item.steps[0] as NumberStep;
  expect(step.kind).toBe('number');
  return step.answer;
};

describe('mentalRoundLarge', () => {
  it('draws at every tier for all four skills, 500 seeds, without throwing', () => {
    for (const { skill, maxSum, op } of SKILLS) {
      const gen = mentalRoundLarge(skill, maxSum, op);
      const min = maxSum === RANGE_10000 ? 1000 : 10000;
      for (const tier of [1, 2, 3] as const) {
        for (let seed = 0; seed < 500; seed++) {
          const item = gen(mulberry32(seed), tier) as PracticeItem;
          expect(item.story.key).toBe('mentalRoundCalc');
          const { a, b } = item.story.params as { a: number; b: number };
          const unit =
            maxSum === RANGE_10000 ? (tier === 1 ? 1000 : 100) : tier === 1 ? 10000 : 1000;
          expect(a % unit).toBe(0);
          expect(b % unit).toBe(0);
          expect(a).toBeGreaterThanOrEqual(min);
          expect(b).toBeGreaterThanOrEqual(min);
          const answer = numberAnswer(item);
          expect(answer).toBe(op === 'add' ? a + b : a - b);
          expect(answer).toBeGreaterThanOrEqual(0);
          expect(answer).toBeLessThanOrEqual(maxSum);
          // R239: mental-add never lands exactly on maxSum (a + b < maxSum).
          if (op === 'add') expect(a + b).toBeLessThan(maxSum);
        }
      }
    }
  });

  it('4-digit T2+ draws round hundreds that are not round thousands (B54/B55 round-hundred mental)', () => {
    for (const { skill, maxSum, op } of SKILLS.filter((s) => s.maxSum === RANGE_10000)) {
      const gen = mentalRoundLarge(skill, maxSum, op);
      for (const tier of [2, 3] as const) {
        let hundreds = 0;
        for (let seed = 0; seed < 200; seed++) {
          const { a, b } = (gen(mulberry32(seed), tier) as PracticeItem).story.params as {
            a: number;
            b: number;
          };
          if (a % 1000 !== 0 || b % 1000 !== 0) hundreds++;
        }
        expect(hundreds, `${skill} t${tier}`).toBeGreaterThan(100);
      }
    }
  });
});

describe('threeSumLarge', () => {
  it('draws at its tier for all four skills, 500 seeds, without throwing', () => {
    for (const { skill, maxSum, op } of SKILLS) {
      const gen = threeSumLarge(skill, maxSum, op);
      const min = maxSum === RANGE_10000 ? 1000 : 10000;
      const unit = maxSum === RANGE_10000 ? 1000 : 10000;
      const tiers = maxSum === RANGE_10000 ? [2, 3] : [3];
      for (const tier of tiers as (1 | 2 | 3)[]) {
        for (let seed = 0; seed < 500; seed++) {
          const item = gen(mulberry32(seed), tier) as PracticeItem;
          expect(item.story.key).toBe('threeSumCalc');
          const { a, b, c } = item.story.params as { a: number; b: number; c: number };
          expect(a).toBeGreaterThanOrEqual(min);
          expect(b).toBeGreaterThanOrEqual(min);
          expect(c).toBeGreaterThanOrEqual(min);
          const answer = numberAnswer(item);
          if (op === 'add') {
            expect((a + b) % unit).toBe(0);
            expect(answer).toBe(a + b + c);
          } else {
            expect((b + c) % unit).toBe(0);
            expect(answer).toBe(a - b - c);
            // R239: a < maxSum — a = maxSum would be one digit longer than
            // the skill's range.
            expect(a).toBeLessThan(maxSum);
          }
          expect(answer).toBeGreaterThanOrEqual(0);
          expect(answer).toBeLessThanOrEqual(maxSum);
        }
      }
    }
  });
});
