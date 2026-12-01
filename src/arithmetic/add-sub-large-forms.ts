// Large add/sub forms (Math plan Phase 1 + Phase 2 + Phase 3): the 4/5-digit
// skills (`add-4digit`, `sub-4digit`, `add-5digit`, `sub-5digit`) show in ten
// forms — `calc` (the legacy single-answer pad), `column` (digit-by-digit
// column method), both from T1 (R209.2), plus Phase 2's `mental-round`
// (T1+), `compare-results` and `pick-extreme` (T2+), `three-sum` (T2 for
// 4-digit, T3 for 5-digit), plus Phase 3's `find-unknown` and
// `missing-digit-column` (T2+), `filter-threshold` (T3) and `bracket-expr`
// (T3, 5-digit only). A 5-digit column item is ~9 steps; it can
// still advance the box thanks to the per-step threshold (R213:
// advanceMs × steps). Form 0 keeps the legacy calc path unchanged; the
// form draw (one rng draw, see item-form-picker) shifts later draws by
// one, so pinned seeds are regenerated in the same PR.
// Table weight (R235, ANSWER to QUESTION M211; R244): pickForm draws uniformly
// among eligible entries, so a form's weight IS its row count — calc ×3 at
// T1, +2 at T2 and +1 at T3 (R244: calc must stay ≥ 1/3 at every tier),
// column ×2 at every tier. Ratios: T1 calc 1/2, column 1/3, mental 1/6;
// T2 4-digit calc 5/13, column 2/13, others 1/13; T2 5-digit calc 5/12,
// column 1/6, others 1/12; T3 4-digit calc 2/5, column 2/15, others 1/15;
// T3 5-digit calc 3/8, column 1/8, others 1/16. (Phase 3 added four
// single rows: find-unknown + missing-digit-column at T2, filter-threshold
// at T3, bracket-expr at T3 for 5-digit only.)
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import type { PracticeItem } from '../practice/practice-scene';
import type { ReasoningGenerator } from '../reasoning/reasoning-types';
import type { AddSubOp } from './add-sub-bug-catalogue';
import { buildColumnSteps } from './add-sub-column-steps';
import { largeColumnPair } from './add-sub-large-column-pair';
import { compareResultsLarge, pickExtremeLarge } from './add-sub-large-compare-generators';
import { bracketExprLarge, filterThresholdLarge } from './add-sub-large-filter-generators';
import { mentalRoundLarge, threeSumLarge } from './add-sub-large-mental-generators';
import { findUnknownLarge, missingDigitColumnLarge } from './add-sub-large-unknown-generators';
import { arithmeticItem, ref } from './arithmetic-distractors';
import type { ColumnCalcScene } from './column-calc-scene-types';

export type LargeAddSubForm =
  | 'calc'
  | 'column'
  | 'mental-round'
  | 'compare-results'
  | 'pick-extreme'
  | 'three-sum'
  | 'find-unknown'
  | 'missing-digit-column'
  | 'filter-threshold'
  | 'bracket-expr';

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
    ...weighted('calc', 2, 2),
    ...weighted('calc', 3, 1),
    ...weighted('column', 1, 2),
    { form: 'mental-round', minTier: 1 },
    { form: 'compare-results', minTier: 2 },
    { form: 'pick-extreme', minTier: 2 },
    { form: 'three-sum', minTier: 2 },
    { form: 'find-unknown', minTier: 2 },
    { form: 'missing-digit-column', minTier: 2 },
    { form: 'filter-threshold', minTier: 3 },
  ],
  'sub-4digit': [
    ...weighted('calc', 1, 3),
    ...weighted('calc', 2, 2),
    ...weighted('calc', 3, 1),
    ...weighted('column', 1, 2),
    { form: 'mental-round', minTier: 1 },
    { form: 'compare-results', minTier: 2 },
    { form: 'pick-extreme', minTier: 2 },
    { form: 'three-sum', minTier: 2 },
    { form: 'find-unknown', minTier: 2 },
    { form: 'missing-digit-column', minTier: 2 },
    { form: 'filter-threshold', minTier: 3 },
  ],
  'add-5digit': [
    ...weighted('calc', 1, 3),
    ...weighted('calc', 2, 2),
    ...weighted('calc', 3, 1),
    ...weighted('column', 1, 2),
    { form: 'mental-round', minTier: 1 },
    { form: 'compare-results', minTier: 2 },
    { form: 'pick-extreme', minTier: 2 },
    { form: 'three-sum', minTier: 3 },
    { form: 'find-unknown', minTier: 2 },
    { form: 'missing-digit-column', minTier: 2 },
    { form: 'filter-threshold', minTier: 3 },
    { form: 'bracket-expr', minTier: 3 },
  ],
  'sub-5digit': [
    ...weighted('calc', 1, 3),
    ...weighted('calc', 2, 2),
    ...weighted('calc', 3, 1),
    ...weighted('column', 1, 2),
    { form: 'mental-round', minTier: 1 },
    { form: 'compare-results', minTier: 2 },
    { form: 'pick-extreme', minTier: 2 },
    { form: 'three-sum', minTier: 3 },
    { form: 'find-unknown', minTier: 2 },
    { form: 'missing-digit-column', minTier: 2 },
    { form: 'filter-threshold', minTier: 3 },
    { form: 'bracket-expr', minTier: 3 },
  ],
};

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
 *  the Phase 2/3 forms draw from their own generators. */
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
    if (form === 'find-unknown') return findUnknownLarge(skillId, maxSum, op)(rng, tier);
    if (form === 'missing-digit-column')
      return missingDigitColumnLarge(skillId, maxSum, op)(rng, tier);
    if (form === 'filter-threshold') return filterThresholdLarge(skillId, maxSum, op)(rng, tier);
    if (form === 'bracket-expr') return bracketExprLarge(skillId, maxSum, op)(rng, tier);
    return calc(rng, tier);
  };
}
