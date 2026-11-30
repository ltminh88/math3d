// Column-calc generator (boost, Phase 2A): skill `add-sub-column`. The child
// fills the result right→left one digit at a time (one `number` step per column,
// 0–9 pad), with a two-option regroup choice for every column but the last —
// "Có nhớ 1 không?" for addition, "Có phải vay 1 không?" for subtraction.
//
// Pairs come from the Phase 1A ladder picker at the tier's ladder step, then
// rejection-sampled to a result ≤ 999: column items stay within three columns
// (phase 2A risk mitigation — 4/5-digit skills keep the single-answer pad).
// The steps live in add-sub-column-steps.ts (Math plan Phase 1 split,
// seed-equal — see the seed-equality test in add-sub-column-generator.test.ts).
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import type { AddSubOp } from './add-sub-bug-catalogue';
import { buildColumnSteps } from './add-sub-column-steps';
import { ladderOfSkillTier, pickLadderPair } from './add-sub-pair-pickers';
import { arithmeticItem, ref } from './arithmetic-distractors';
import { RANGE_1000 } from './arithmetic-ranges';
import type { ColumnCalcScene } from './column-calc-scene-types';

const CAP = RANGE_1000;

/** A ladder pair whose operands and result all fit in three columns. */
const columnPair = (rng: Rng, tier: SkillTier): { a: number; b: number; op: AddSubOp } => {
  const ladder = ladderOfSkillTier(rng, tier);
  const op: AddSubOp = rng() < 0.5 ? '+' : '−';
  for (let t = 0; t < 500; t++) {
    const [a, b] = pickLadderPair(rng, op, ladder);
    if (a >= CAP || b >= CAP) continue;
    const result = op === '+' ? a + b : a - b;
    if (result < 0 || result >= CAP) continue;
    return { a, b, op };
  }
  // Unreachable in practice (the rejection space is huge); a no-regroup pair.
  return op === '+' ? { a: 123, b: 234, op } : { a: 876, b: 123, op };
};

export const columnCalc: ReasoningGenerator = (rng, tier) => {
  const { a, b, op } = columnPair(rng, tier);
  const scene: ColumnCalcScene = {
    kind: 'column-calc',
    op,
    top: a,
    bottom: b,
    filled: [],
    carries: [],
    focusCol: 0,
  };
  return arithmeticItem(
    'add-sub-column',
    tier,
    ref('columnCalc', { a, op, b }),
    buildColumnSteps(a, b, op),
    [],
    scene,
  );
};

export const ADD_SUB_COLUMN_GENERATORS: Record<string, ReasoningGenerator> = {
  'add-sub-column': columnCalc,
};
