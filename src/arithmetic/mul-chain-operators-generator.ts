// mul-chain-operators (phase 11, split out of mul-div-large-word-problems.ts):
// a written chain of two operations on a 4-5 digit product. The T3 form
// (a + b × c) is the left-to-right trap: multiply first.
import { randInt } from '../learning/seeded-rng';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { RANGE_10000, RANGE_100000 } from './arithmetic-ranges';
import { pickMulPair } from './mul-generators';
/** A chain of operators: T1 a × b + c (4-digit a, final ≤ 10 000), T2 a × b − c
 *  (5-digit a, final ≥ 0), T3 a + b × c (multiply first — the left-to-right trap). */
export const mulChainOperators: ReasoningGenerator = (rng, tier) => {
  if (tier === 1) {
    for (let t = 0; t < 500; t++) {
      const [a, b] = pickMulPair(rng, RANGE_10000, tier);
      const c = randInt(rng, 1, 9) * 100;
      const final = a * b + c;
      if (final > RANGE_10000) continue;
      return arithmeticItem(
        'mul-chain-operators',
        tier,
        ref('chainCalc', { expr: `${a} × ${b} + ${c}` }),
        [numberStep(ref('askResult'), final)],
      );
    }
    return arithmeticItem(
      'mul-chain-operators',
      tier,
      ref('chainCalc', { expr: '1002 × 2 + 100' }),
      [numberStep(ref('askResult'), 2104)],
    );
  }
  if (tier === 2) {
    for (let t = 0; t < 500; t++) {
      const [a, b] = pickMulPair(rng, RANGE_100000, tier);
      const c = randInt(rng, 1, 9) * 1000;
      const final = a * b - c;
      if (final < 0) continue;
      return arithmeticItem(
        'mul-chain-operators',
        tier,
        ref('chainCalc', { expr: `${a} × ${b} − ${c}` }),
        [numberStep(ref('askResult'), final)],
      );
    }
    return arithmeticItem(
      'mul-chain-operators',
      tier,
      ref('chainCalc', { expr: '10005 × 2 − 1000' }),
      [numberStep(ref('askResult'), 19010)],
    );
  }
  for (let t = 0; t < 500; t++) {
    const [b, c] = pickMulPair(rng, RANGE_100000, 2);
    const a = randInt(rng, 1, 9) * 1000;
    const final = a + b * c;
    if (final >= RANGE_100000) continue;
    return arithmeticItem(
      'mul-chain-operators',
      tier,
      ref('chainCalc', { expr: `${a} + ${b} × ${c}` }),
      [numberStep(ref('askResult'), final)],
    );
  }
  return arithmeticItem(
    'mul-chain-operators',
    tier,
    ref('chainCalc', { expr: '1000 + 10005 × 2' }),
    [numberStep(ref('askResult'), 21010)],
  );
};
