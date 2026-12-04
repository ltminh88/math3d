// Large add/sub mental forms (Math plan Phase 2): round-number mental
// sums and three-number sums for the 4/5-digit skills. Both operands of
// mental-round are round (thousands at T1 and hundreds at T2+ for 4-digit;
// ten-thousands at T1 and thousands at T2+ for 5-digit). Three-sum keeps one pair summing to a
// round number so the child groups it first: a + b + c with a + b round,
// a − b − c with b + c round; the operands themselves are ordinary.
import { type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { RANGE_10000, RANGE_100000 } from './arithmetic-ranges';

type LargeOp = 'add' | 'sub';

/** Round unit for the mental-round operands: the big round unit at T1, one place lower at T2+. */
const roundUnitOf = (maxSum: number, tier: SkillTier): number => {
  if (maxSum === RANGE_10000) return tier === 1 ? 1000 : 100;
  return tier === 1 ? 10000 : 1000;
};

/** Fallbacks when rejection sampling misses (never in practice). */
const MENTAL_FALLBACK: Record<number, Record<LargeOp, [number, number]>> = {
  [RANGE_10000]: { add: [3000, 4000], sub: [8000, 3000] },
  [RANGE_100000]: { add: [30000, 40000], sub: [80000, 30000] },
};

const THREE_SUM_FALLBACK: Record<number, Record<LargeOp, [number, number, number]>> = {
  [RANGE_10000]: { add: [2341, 2659, 3000], sub: [8000, 2341, 2659] },
  [RANGE_100000]: { add: [23410, 26590, 30000], sub: [80000, 23410, 26590] },
};

/** Both operands round, in range, result in range and never negative. */
export const mentalRoundLarge =
  (skillId: string, maxSum: number, op: LargeOp): ReasoningGenerator =>
  (rng, tier) => {
    const unit = roundUnitOf(maxSum, tier);
    const min = maxSum === RANGE_10000 ? 1000 : 10000;
    const opSign = op === 'add' ? '+' : '−';
    const prompt = op === 'add' ? 'askSum' : 'askDiff';
    // Bounds keep the second operand's range non-empty: add leaves room
    // for b ≥ min AND keeps a + b < maxSum (R239: ~20% of draws hit exactly
    // maxSum otherwise), sub keeps b < a (so the answer is never 0 by a
    // degenerate a − a draw).
    const aMax = op === 'add' ? maxSum / unit - min / unit - 1 : maxSum / unit - 1;
    const aMin = op === 'add' ? min / unit : min / unit + 1;
    for (let t = 0; t < 500; t++) {
      const aUnits = randInt(rng, aMin, aMax);
      const a = aUnits * unit;
      let b: number;
      if (op === 'add') {
        const bUnits = randInt(rng, min / unit, maxSum / unit - aUnits - 1);
        b = bUnits * unit;
      } else {
        const bUnits = randInt(rng, min / unit, aUnits - 1);
        b = bUnits * unit;
      }
      if (b < min) continue;
      const answer = op === 'add' ? a + b : a - b;
      if (answer < 0 || answer > maxSum) continue;
      return arithmeticItem(skillId, tier, ref('mentalRoundCalc', { a, op: opSign, b }), [
        numberStep(ref(prompt), answer),
      ]);
    }
    const [a, b] = MENTAL_FALLBACK[maxSum]?.[op] ?? [3000, 4000];
    const answer = op === 'add' ? a + b : a - b;
    return arithmeticItem(skillId, tier, ref('mentalRoundCalc', { a, op: opSign, b }), [
      numberStep(ref(prompt), answer),
    ]);
  };

/** A round pair target: a multiple of the skill's round unit, 2 000 and up. */
const roundPairTarget = (rng: Rng, maxSum: number): number => {
  const unit = maxSum === RANGE_10000 ? 1000 : 10000;
  return randInt(rng, 2, maxSum / unit - 2) * unit;
};

/**
 * Three numbers, one pair summing to a round number. Add: a + b + c with
 * a + b round. Sub: a − b − c with b + c round, so a − (b + c) is the
 * grouping. The operands are ordinary numbers (only the pair sum is
 * round); every operand is at least the skill's minimum (1 000 / 10 000)
 * and the result stays in range, never negative. Sub keeps a < maxSum
 * (R239: a = maxSum would be one digit longer than the skill's range).
 */
export const threeSumLarge =
  (skillId: string, maxSum: number, op: LargeOp): ReasoningGenerator =>
  (rng, tier) => {
    const min = maxSum === RANGE_10000 ? 1000 : 10000;
    for (let t = 0; t < 500; t++) {
      const round = roundPairTarget(rng, maxSum);
      const x = randInt(rng, min, round - min);
      const y = round - x;
      if (y < min) continue;
      if (op === 'add') {
        const c = randInt(rng, min, maxSum - round);
        if (round + c > maxSum) continue;
        return arithmeticItem(skillId, tier, ref('threeSumCalc', { a: x, op: '+', b: y, c }), [
          numberStep(ref('askSum'), round + c),
        ]);
      }
      const a = randInt(rng, round + min, maxSum - 1);
      if (a - round < 0) continue;
      return arithmeticItem(skillId, tier, ref('threeSumCalc', { a, op: '−', b: x, c: y }), [
        numberStep(ref('askResult'), a - round),
      ]);
    }
    const [a, b, c] = THREE_SUM_FALLBACK[maxSum]?.[op] ?? [3000, 2000, 4000];
    const answer = op === 'add' ? a + b + c : a - b - c;
    return arithmeticItem(
      skillId,
      tier,
      ref('threeSumCalc', { a, op: op === 'add' ? '+' : '−', b, c }),
      [numberStep(ref(op === 'add' ? 'askSum' : 'askResult'), answer)],
    );
  };
