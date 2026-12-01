// Large add/sub unknown forms tests (Math plan Phase 3): find-unknown (the
// equation holds, the answer is the unknown, in range) and
// missing-digit-column (hidden digits are the true digits, never trivially
// readable, distinct columns, scene matches the item).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { PracticeItem } from '../practice/practice-scene';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { columnsOf } from './add-sub-column-steps';
import { findUnknownLarge, missingDigitColumnLarge } from './add-sub-large-unknown-generators';
import { RANGE_10000, RANGE_100000 } from './arithmetic-ranges';
import type { ColumnCalcScene } from './column-calc-scene-types';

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

/** The unknown of a bare equation ("? + b = c" / "a − ? = c" / "? − b = c"). */
const unknownOf = (text: string): number => {
  const m1 = /^\? \+ (\d+) = (\d+)$/.exec(text);
  if (m1) return Number(m1[2]) - Number(m1[1]);
  const m2 = /^(\d+) − \? = (\d+)$/.exec(text);
  if (m2) return Number(m2[1]) - Number(m2[2]);
  const m3 = /^\? − (\d+) = (\d+)$/.exec(text);
  if (m3) return Number(m3[1]) + Number(m3[2]);
  throw new Error(`unknown equation does not parse: ${text}`);
};

describe('findUnknownLarge', () => {
  it('draws at T2+ for all four skills, 500 seeds, equation holds', () => {
    for (const { skill, maxSum, op } of SKILLS) {
      const gen = findUnknownLarge(skill, maxSum, op);
      const min = maxSum === RANGE_10000 ? 1000 : 10000;
      for (const tier of [2, 3] as const) {
        for (let seed = 0; seed < 500; seed++) {
          const item = gen(mulberry32(seed), tier) as PracticeItem;
          expect(['unknownEq', 'unknownEqFind']).toContain(item.story.key);
          const text = String(item.story.params?.text ?? '');
          const answer = numberAnswer(item);
          expect(answer).toBe(unknownOf(text));
          expect(answer).toBeGreaterThanOrEqual(min);
          expect(answer).toBeLessThan(maxSum);
          // The equation's numbers are in range (the result of a subtraction
          // can be small — only the operands and the answer sit above min)
          // and never equal maxSum (R244 cap: 10 000 would be one digit too long).
          for (const n of text.match(/\d+/g)?.map(Number) ?? []) {
            expect(n).toBeGreaterThanOrEqual(0);
            expect(n).toBeLessThan(maxSum);
          }
        }
      }
    }
  });

  it('add uses "? + b = c", sub uses both minuend and subtrahend roles', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 500; seed++) {
      const item = findUnknownLarge(
        'sub-4digit',
        RANGE_10000,
        'sub',
      )(mulberry32(seed), 2) as PracticeItem;
      seen.add(String(item.story.params?.text ?? '').replace(/\d+/g, 'n'));
    }
    expect(seen.has('? − n = n')).toBe(true);
    expect(seen.has('n − ? = n')).toBe(true);
  });
});

const PLACE_PROMPTS = [
  'askMissingDigitOnes',
  'askMissingDigitTens',
  'askMissingDigitHundreds',
  'askMissingDigitThousands',
  'askMissingDigitTenThousands',
] as const;

describe('missingDigitColumnLarge', () => {
  it('draws at T2+ for all four skills, 500 seeds, hidden digits are true', () => {
    for (const { skill, maxSum, op } of SKILLS) {
      const gen = missingDigitColumnLarge(skill, maxSum, op);
      const min = maxSum === RANGE_10000 ? 1000 : 10000;
      for (const tier of [2, 3] as const) {
        for (let seed = 0; seed < 500; seed++) {
          const item = gen(mulberry32(seed), tier) as PracticeItem;
          expect(item.story.key).toBe('missingDigitColumn');
          const a = Number(item.story.params?.a);
          const b = Number(item.story.params?.b);
          const result = op === 'add' ? a + b : a - b;
          expect(a).toBeGreaterThanOrEqual(min);
          expect(b).toBeGreaterThanOrEqual(min);
          expect(result).toBeGreaterThanOrEqual(0);
          expect(result).toBeLessThanOrEqual(maxSum);
          const cols = columnsOf(a, b, op === 'add' ? '+' : '−');
          const hidden = String(item.story.params?.hidden ?? '')
            .split(',')
            .filter(Boolean)
            .map((h) => {
              const [row, col] = h.split(':');
              return { row: row as 'top' | 'bottom' | 'result', col: Number(col) };
            });
          expect(hidden.length).toBeGreaterThanOrEqual(1);
          expect(hidden.length).toBeLessThanOrEqual(tier === 3 ? 2 : 1);
          // Distinct columns, so each prompt's place names exactly one '?'.
          expect(new Set(hidden.map((h) => h.col)).size).toBe(hidden.length);
          // One number step per hidden digit, units first, prompt names the place.
          const steps = item.steps as NumberStep[];
          expect(steps).toHaveLength(hidden.length);
          const sorted = [...hidden].sort((x, y) => x.col - y.col);
          steps.forEach((step, i) => {
            const h = sorted[i] as { row: string; col: number };
            expect(step.kind).toBe('number');
            expect(step.prompt.key).toBe(PLACE_PROMPTS[h.col]);
            const c = cols[h.col] as { topDigit: number; bottomDigit: number; digit: number };
            const want =
              h.row === 'top' ? c.topDigit : h.row === 'bottom' ? c.bottomDigit : c.digit;
            expect(step.answer).toBe(want);
          });
          // The scene hides exactly the same digits, and focuses the first.
          const scene = item.scene as unknown as ColumnCalcScene;
          expect(scene.kind).toBe('column-calc');
          expect(scene.top).toBe(a);
          expect(scene.bottom).toBe(b);
          expect(scene.hidden).toEqual(hidden.map((h) => ({ row: h.row, col: h.col })));
          expect(scene.focusCol).toBe(sorted[0]?.col ?? 0);
          // The result row is filled (R244): only the hidden digits show '?'.
          expect(scene.filled).toEqual(String(result).split('').reverse().map(Number));
          // The story shows '?' exactly at the hidden places.
          for (const row of ['top', 'bottom', 'result'] as const) {
            const shown = String(item.story.params?.[row] ?? '');
            const hiddenCols = hidden.filter((h) => h.row === row).map((h) => h.col);
            expect(shown.split('?').length - 1).toBe(hiddenCols.length);
          }
          // T3 always regroups somewhere (the tier ladder guarantees it).
          if (tier === 3) expect(cols.some((c) => c.carryOut)).toBe(true);
        }
      }
    }
  });

  it('never hides a trivially readable digit (500 seeds, every skill)', () => {
    for (const { skill, maxSum, op } of SKILLS) {
      const gen = missingDigitColumnLarge(skill, maxSum, op);
      for (const tier of [2, 3] as const) {
        for (let seed = 0; seed < 500; seed++) {
          const item = gen(mulberry32(seed), tier) as PracticeItem;
          const a = Number(item.story.params?.a);
          const b = Number(item.story.params?.b);
          const cols = columnsOf(a, b, op === 'add' ? '+' : '−');
          const hidden = String(item.story.params?.hidden ?? '')
            .split(',')
            .filter(Boolean)
            .map((h) => {
              const [row, col] = h.split(':');
              return { row: row as 'top' | 'bottom' | 'result', col: Number(col) };
            });
          for (const h of hidden) {
            const c = cols[h.col] as {
              topDigit: number;
              bottomDigit: number;
              digit: number;
              carryIn: 0 | 1;
            };
            if (h.row === 'top') {
              expect(
                c.bottomDigit === 0 && c.carryIn === 0,
                `top ${h.col} copies the result digit`,
              ).toBe(false);
            }
            if (h.row === 'bottom') {
              expect(
                c.topDigit === c.digit && c.carryIn === 0,
                `bottom ${h.col} answers 0 by sight`,
              ).toBe(false);
            }
          }
        }
      }
    }
  });
});
