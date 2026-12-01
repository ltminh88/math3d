// Large add/sub filter and bracket forms (Math plan Phase 3): select all
// expressions whose result passes a threshold, and bracketed two-op
// expressions with large numbers (5-digit, T3 only).
import { randInt } from '../learning/seeded-rng';
import type { ChoiceOption, Misconception, ReasoningGenerator } from '../reasoning/reasoning-types';
import { type AddSubBug, bugsFor } from './add-sub-bug-catalogue';
import { pickAddPair, pickSubPair } from './add-sub-pair-pickers';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { RANGE_10000, RANGE_100000 } from './arithmetic-ranges';

type LargeOp = 'add' | 'sub';

const correctOf = (a: number, b: number, op: LargeOp): number => (op === 'add' ? a + b : a - b);

/**
 * Deterministic fallback pairs with results spaced far apart (R251): used
 * only when 20 resamples still leave r3 − r2 < 2 — in practice never, the
 * reviewer's 5000-seed probe found none. Results are 1200 / 1500 / 1900 /
 * 2400 (×10 for the 5-digit range), all < maxSum, all distinct.
 */
const spacedExprs = (op: LargeOp, maxSum: number): { a: number; b: number; result: number }[] => {
  const u = maxSum === RANGE_10000 ? 1 : 10;
  const pairs: [number, number][] =
    op === 'add'
      ? [
          [1100 * u, 100 * u],
          [1300 * u, 200 * u],
          [1600 * u, 300 * u],
          [2000 * u, 400 * u],
        ]
      : [
          [1500 * u, 300 * u],
          [1800 * u, 300 * u],
          [2200 * u, 300 * u],
          [2700 * u, 300 * u],
        ];
  return pairs.map(([a, b]) => ({ a, b, result: correctOf(a, b, op) }));
};

/**
 * Filter by threshold (T3): four expressions, select all with result > X (or
 * < X); a multi step. X is an integer STRICTLY between the 2nd and 3rd
 * smallest results — the roundest such number (try the unit, then each tenth,
 * down to 1) — so exactly two of the four pass, never none, never all, and
 * X never equals any option's result (R244). The four expressions are
 * resampled while r3 − r2 < 2 (no integer fits strictly between them).
 * Results never equal maxSum (R244 cap). A wrong option names the bug whose
 * value would have passed the threshold, when one fits (the
 * compare-results pattern), else 'near-miss'.
 */
export const filterThresholdLarge =
  (skillId: string, maxSum: number, op: LargeOp): ReasoningGenerator =>
  (rng, tier) => {
    const sign = op === 'add' ? '+' : '−';
    const min = maxSum === RANGE_10000 ? 1000 : 10000;
    const drawExprs = (): { a: number; b: number; result: number }[] => {
      const exprs: { a: number; b: number; result: number }[] = [];
      const results: number[] = [];
      for (let t = 0; t < 500 && exprs.length < 4; t++) {
        const [a, b] =
          op === 'add' ? pickAddPair(rng, maxSum, tier) : pickSubPair(rng, maxSum, tier);
        const result = correctOf(a, b, op);
        if (result >= maxSum || results.includes(result)) continue;
        exprs.push({ a, b, result });
        results.push(result);
      }
      // Fallback (never reached in practice): fixed pairs with distinct results.
      for (let i = 0; exprs.length < 4; i++) {
        const a = min + i * min;
        const b = min;
        const result = correctOf(a, b, op);
        if (result >= maxSum || results.includes(result)) continue;
        exprs.push({ a, b, result });
        results.push(result);
      }
      return exprs;
    };
    // Resample the pairs until the middle gap fits a strict threshold
    // (r3 − r2 < 2 leaves no integer strictly between r2 and r3). The loop
    // is BOUNDED (R251): 20 resamples, then a deterministic fallback with
    // results spaced far apart — never a colliding threshold (R245).
    let exprs = drawExprs();
    let gapOk = false;
    for (let attempt = 0; attempt < 20 && !gapOk; attempt++) {
      const gap = exprs.map((e) => e.result).sort((x, y) => x - y);
      if ((gap[2] as number) - (gap[1] as number) >= 2) {
        gapOk = true;
        break;
      }
      exprs = drawExprs();
    }
    if (!gapOk) exprs = spacedExprs(op, maxSum);
    const sorted = exprs.map((e) => e.result).sort((x, y) => x - y);
    const r2 = sorted[1] as number;
    const r3 = sorted[2] as number;
    const unit = maxSum === RANGE_10000 ? 1000 : 10000;
    // The roundest integer strictly between r2 and r3: u = 1 always works
    // once r3 − r2 ≥ 2, so the loop always picks a threshold.
    let x = r3 - 1;
    for (let u = unit; u >= 1; u = Math.floor(u / 10)) {
      const candidate = Math.floor((r3 - 1) / u) * u;
      if (candidate > r2) {
        x = candidate;
        break;
      }
    }
    const greater = rng() < 0.5;
    const passes = (v: number): boolean => (greater ? v > x : v < x);
    const options: ChoiceOption[] = exprs.map((e) => {
      const correct = passes(e.result);
      let misconception: Misconception | undefined;
      if (!correct) {
        const bug = bugsFor(e.a, e.b, sign).find(
          (f: { value: number; bug: AddSubBug }) => f.value <= maxSum && passes(f.value),
        );
        misconception = bug?.bug ?? 'near-miss';
      }
      return {
        id: `${e.a}${sign}${e.b}`,
        label: ref('filterExpr', { expr: `${e.a} ${sign} ${e.b}` }),
        correct,
        ...(misconception ? { misconception } : {}),
      };
    });
    return arithmeticItem(
      skillId,
      tier,
      ref('filterThresholdStory', {
        expr1: `${exprs[0]?.a} ${sign} ${exprs[0]?.b}`,
        expr2: `${exprs[1]?.a} ${sign} ${exprs[1]?.b}`,
        expr3: `${exprs[2]?.a} ${sign} ${exprs[2]?.b}`,
        expr4: `${exprs[3]?.a} ${sign} ${exprs[3]?.b}`,
      }),
      [
        {
          kind: 'multi',
          prompt: ref(greater ? 'filterGreater' : 'filterSmaller', { x }),
          options,
        },
      ],
    );
  };

/**
 * Bracketed two-op expression (T3, 5-digit only): `a − (b + c)` or
 * `(a − b) + c`, all operands round thousands, every operand and the result
 * below 100 000 (R239: a = maxSum would be one digit longer than the skill's
 * range). One number step; the answer is the whole expression's value.
 */
export const bracketExprLarge =
  (skillId: string, maxSum: number, op: LargeOp): ReasoningGenerator =>
  (rng, tier) => {
    if (maxSum < RANGE_100000) {
      throw new Error(`bracket-expr: 5-digit skills only, got maxSum ${maxSum}`);
    }
    // Both bracket forms are subtraction-led whatever the skill's op (phase
    // file): `a − (b + c)` and `(a − b) + c`. The tier is T3-only by the
    // LARGE_FORMS table.
    void tier;
    void op;
    const unit = 1000;
    const min = 10000;
    const cap = 99000;
    const roundSteps = (lo: number, hi: number): number =>
      randInt(rng, lo / unit, hi / unit) * unit;
    const isSub = rng() < 0.5;
    if (isSub) {
      const s = roundSteps(2 * min, cap - min);
      const b = roundSteps(min, s - min);
      const c = s - b;
      const a = roundSteps(s + min, cap);
      return arithmeticItem(skillId, tier, ref('bracketExprSub', { a, b, c }), [
        numberStep(ref('askResult'), a - s),
      ]);
    }
    const d = roundSteps(min, cap - min);
    const b = roundSteps(min, cap - d);
    const c = roundSteps(min, cap - d);
    const a = b + d;
    return arithmeticItem(skillId, tier, ref('bracketExprAdd', { a, b, c }), [
      numberStep(ref('askResult'), d + c),
    ]);
  };
