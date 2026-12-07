// mul-chain-operators (phase 11, split out of mul-div-large-word-problems.ts):
// a written chain of two operations on a 4-5 digit product. The T3 form
// (a + b × c) is the left-to-right trap: multiply first. M7 adds a second shape
// at every tier: a classmate's result for the same chain, right or a real slip.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { pickName } from '../reasoning/reasoning-distractors';
import type { ReasoningGenerator, ReasoningStep } from '../reasoning/reasoning-types';
import { arithmeticItem, numberStep, ref, wrongMulByForgotCarry } from './arithmetic-distractors';
import { RANGE_10000, RANGE_100000 } from './arithmetic-ranges';
import { twoShapes } from './arithmetic-two-shapes';
import { pickMulPair } from './mul-generators';

interface Chain {
  readonly expr: string;
  readonly final: number;
  /** Results a child gets by a real slip: stops after ×, forgets a carry, works left to right. */
  readonly slips: readonly number[];
}

/** T1 a × b + c (4-digit a, final ≤ 10 000), T2 a × b − c (5-digit a, final ≥ 0),
 *  T3 a + b × c (multiply first — the left-to-right trap). */
function drawChain(rng: Rng, tier: SkillTier): Chain {
  if (tier === 1) {
    for (let t = 0; t < 500; t++) {
      const [a, b] = pickMulPair(rng, RANGE_10000, tier);
      const c = randInt(rng, 1, 9) * 100;
      const final = a * b + c;
      if (final > RANGE_10000) continue;
      return { expr: `${a} × ${b} + ${c}`, final, slips: [a * b, wrongMulByForgotCarry(a, b) + c] };
    }
    return { expr: '1002 × 2 + 100', final: 2104, slips: [2004] };
  }
  if (tier === 2) {
    for (let t = 0; t < 500; t++) {
      const [a, b] = pickMulPair(rng, RANGE_100000, tier);
      const c = randInt(rng, 1, 9) * 1000;
      const final = a * b - c;
      if (final < 0) continue;
      const slips = [a * b, a * b + c, wrongMulByForgotCarry(a, b) - c];
      return { expr: `${a} × ${b} − ${c}`, final, slips };
    }
    return { expr: '10005 × 2 − 1000', final: 19010, slips: [20010] };
  }
  for (let t = 0; t < 500; t++) {
    const [b, c] = pickMulPair(rng, RANGE_100000, 2);
    const a = randInt(rng, 1, 9) * 1000;
    const final = a + b * c;
    if (final >= RANGE_100000) continue;
    const slips = [(a + b) * c, b * c, a + wrongMulByForgotCarry(b, c)];
    return { expr: `${a} + ${b} × ${c}`, final, slips };
  }
  return { expr: '1000 + 10005 × 2', final: 21010, slips: [22010] };
}

const chainCalc: ReasoningGenerator = (rng, tier) => {
  const { expr, final } = drawChain(rng, tier);
  return arithmeticItem('mul-chain-operators', tier, ref('chainCalc', { expr }), [
    numberStep(ref('askResult'), final),
  ]);
};

/** "Bạn An tính: 1 203 × 3 + 400 = 4 009. Đúng hay sai?" — the fix is the result. */
const chainCheck: ReasoningGenerator = (rng, tier) => {
  const { expr, final, slips } = drawChain(rng, tier);
  const cap = tier === 1 ? RANGE_10000 : RANGE_100000;
  const wrong = [...new Set(slips)].filter((v) => v > 0 && v <= cap && v !== final);
  const truth = wrong.length === 0 || rng() < 0.5;
  const shown = truth ? final : pick(rng, wrong);
  const name = pickName(rng);
  const step: ReasoningStep = {
    kind: 'verdict',
    prompt: ref('isNameTrue', { name }),
    statement: ref('stmtEq', { text: expr, value: shown }),
    answer: truth,
    ...(truth ? {} : { fix: { prompt: ref('askCorrect'), answer: final } }),
  };
  return arithmeticItem(
    'mul-chain-operators',
    tier,
    ref('chainCheck', { name, expr, shown }),
    [step],
    truth ? [] : [final],
  );
};

export const mulChainOperators = twoShapes(chainCalc, chainCheck);
