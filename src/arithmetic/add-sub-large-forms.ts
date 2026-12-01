// Large add/sub forms (Math plan Phase 1 + Phase 2): the 4/5-digit skills
// (`add-4digit`, `sub-4digit`, `add-5digit`, `sub-5digit`) show in six
// forms — `calc` (the legacy single-answer pad), `column` (digit-by-digit
// column method), both from T1 (R209.2), plus Phase 2's `mental-round`
// (T1+), `compare-results` and `pick-extreme` (T2+), `three-sum` (T2 for
// 4-digit, T3 for 5-digit). A 5-digit column item is ~9 steps; it can
// still advance the box thanks to the per-step threshold (R213:
// advanceMs × steps). Form 0 keeps the legacy calc path unchanged; the
// form draw (one rng draw, see item-form-picker) shifts later draws by
// one, so pinned seeds are regenerated in the same PR.
// Table weight (R235, ANSWER to QUESTION M211): pickForm draws uniformly
// among eligible entries, so a form's weight IS its row count — calc ×3,
// column ×2 at every tier. Ratios: T1 calc 1/2, column 1/3, mental 1/6;
// T2 4-digit calc 1/3, column 2/9, others 1/9; T2 5-digit calc 3/8,
// column 1/4, others 1/8; T3 calc 1/3, column 2/9, others 1/9.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { PracticeItem } from '../practice/practice-scene';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import type { AddSubOp } from './add-sub-bug-catalogue';
import { buildColumnSteps } from './add-sub-column-steps';
import { compareResultsLarge, pickExtremeLarge } from './add-sub-large-compare-generators';
import { mentalRoundLarge, threeSumLarge } from './add-sub-large-mental-generators';
import { pickAddPair, pickSubPair } from './add-sub-pair-pickers';
import { arithmeticItem, ref } from './arithmetic-distractors';
import { RANGE_100000 } from './arithmetic-ranges';
import type { ColumnCalcScene } from './column-calc-scene-types';

export type LargeAddSubForm =
  | 'calc'
  | 'column'
  | 'mental-round'
  | 'compare-results'
  | 'pick-extreme'
  | 'three-sum';

/** Repeat a form entry N times (table weight, R235): pickForm draws uniformly
 * among eligible entries, so repeats ARE the weight. */
const weighted = (
  form: LargeAddSubForm,
  minTier: SkillTier,
  count: number,
): FormOption<LargeAddSubForm>[] => Array.from({ length: count }, () => ({ form, minTier }));

export const LARGE_FORMS: Readonly<Record<string, readonly FormOption<LargeAddSubForm>[]>> = {
  'add-4digit': [
    ...weighted('calc', 1, 3),
    ...weighted('column', 1, 2),
    { form: 'mental-round', minTier: 1 },
    { form: 'compare-results', minTier: 2 },
    { form: 'pick-extreme', minTier: 2 },
    { form: 'three-sum', minTier: 2 },
  ],
  'sub-4digit': [
    ...weighted('calc', 1, 3),
    ...weighted('column', 1, 2),
    { form: 'mental-round', minTier: 1 },
    { form: 'compare-results', minTier: 2 },
    { form: 'pick-extreme', minTier: 2 },
    { form: 'three-sum', minTier: 2 },
  ],
  'add-5digit': [
    ...weighted('calc', 1, 3),
    ...weighted('column', 1, 2),
    { form: 'mental-round', minTier: 1 },
    { form: 'compare-results', minTier: 2 },
    { form: 'pick-extreme', minTier: 2 },
    { form: 'three-sum', minTier: 3 },
  ],
  'sub-5digit': [
    ...weighted('calc', 1, 3),
    ...weighted('column', 1, 2),
    { form: 'mental-round', minTier: 1 },
    { form: 'compare-results', minTier: 2 },
    { form: 'pick-extreme', minTier: 2 },
    { form: 'three-sum', minTier: 3 },
  ],
};

/** Column counts of a pair and its result (operands and result, digits). */
const columnCount = (a: number, b: number, result: number): number =>
  Math.max(String(a).length, String(b).length, String(result).length);

/** One valid column pair per skill and tier when sampling misses. */
const COLUMN_FALLBACK: Readonly<Record<string, Record<SkillTier, [number, number]>>> = {
  'add-4digit': { 1: [1000, 1000], 2: [1500, 1500], 3: [4567, 3789] },
  'sub-4digit': { 1: [8765, 2341], 2: [4567, 1238], 3: [9876, 137] },
  'add-5digit': { 1: [10000, 10000], 2: [15000, 15000], 3: [45678, 37890] },
  'sub-5digit': { 1: [87654, 23412], 2: [45678, 12349], 3: [98765, 137] },
};

/**
 * A pair for the column form: same tier distribution as the calc form, but
 * the layout stays within the skill's columns (4 for 10 000, 5 for 100 000)
 * — a result of exactly 10 000 / 100 000 would need one column more.
 */
export function largeColumnPair(
  rng: Rng,
  tier: SkillTier,
  skillId: string,
  maxSum: number,
  op: 'add' | 'sub',
): { a: number; b: number } {
  const n = maxSum >= RANGE_100000 ? 5 : 4;
  for (let t = 0; t < 500; t++) {
    const [a, b] = op === 'add' ? pickAddPair(rng, maxSum, tier) : pickSubPair(rng, maxSum, tier);
    const result = op === 'add' ? a + b : a - b;
    if (columnCount(a, b, result) <= n) return { a, b };
  }
  const fallback = COLUMN_FALLBACK[skillId]?.[tier] ?? [1000, 1000];
  return { a: fallback[0], b: fallback[1] };
}

/** The column item for one pair: digit steps + the column scene. */
export function largeColumnItem(
  skillId: string,
  a: number,
  b: number,
  op: AddSubOp,
  tier: SkillTier,
): PracticeItem {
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
    skillId,
    tier,
    ref('columnCalc', { a, op, b }),
    buildColumnSteps(a, b, op),
    [],
    scene,
  );
}

/** The form-aware generator for one large skill: `calc` keeps the legacy
 *  generator untouched; `column` draws a column pair and builds its item;
 *  the Phase 2 forms draw from their own generators. */
export function largeFormGenerator(
  skillId: string,
  maxSum: number,
  op: 'add' | 'sub',
  calc: ReasoningGenerator,
): ReasoningGenerator {
  const table = LARGE_FORMS[skillId];
  if (!table) throw new Error(`large-forms: no form table for skill "${skillId}"`);
  return (rng, tier) => {
    const form = pickForm(rng, tier, table);
    if (form === 'column') {
      const { a, b } = largeColumnPair(rng, tier, skillId, maxSum, op);
      return largeColumnItem(skillId, a, b, op === 'add' ? '+' : '−', tier);
    }
    if (form === 'mental-round') return mentalRoundLarge(skillId, maxSum, op)(rng, tier);
    if (form === 'compare-results') return compareResultsLarge(skillId, maxSum, op)(rng, tier);
    if (form === 'pick-extreme') return pickExtremeLarge(skillId, maxSum, op)(rng, tier);
    if (form === 'three-sum') return threeSumLarge(skillId, maxSum, op)(rng, tier);
    return calc(rng, tier);
  };
}
