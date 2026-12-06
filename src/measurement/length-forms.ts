// Length/perimeter/area forms (Math plan Phase 5): four skills show in a
// second form — `meas-len-add-sub` gets `unit-expr` (expressions with units,
// T2+), `meas-ruler-read` gets `choose-drawing` (pick the segment's length
// among three, T2+), `meas-perimeter-rect` gets `mixed-units` (sides in dm
// and cm, perimeter in cm, T2+) and `meas-area-square` gets `from-perimeter`
// (perimeter → side → area, T3). The picker is the frozen `pickForm`
// (Phase 1): one rng draw per call, uniform among eligible rows, so a form's
// weight IS its row count — legacy ×3, so at T1 the core reading still
// dominates (only legacy is eligible) and at T2+ the new form is 1/4 of draws.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';

export type LengthForm =
  | 'legacy'
  | 'unit-expr'
  | 'choose-drawing'
  | 'mixed-units'
  | 'from-perimeter'
  | 'story';

/** Repeat a form entry N times (table weight, R235): pickForm draws uniformly
 * among eligible entries, so repeats ARE the weight. */
const weighted = (form: LengthForm, minTier: SkillTier, count: number): FormOption<LengthForm>[] =>
  Array.from({ length: count }, () => ({ form, minTier }));

export const LENGTH_FORMS: Readonly<Record<string, readonly FormOption<LengthForm>[]>> = {
  'meas-len-add-sub': [...weighted('legacy', 1, 3), ...weighted('unit-expr', 2, 1)],
  'meas-ruler-read': [...weighted('legacy', 1, 3), ...weighted('choose-drawing', 2, 1)],
  'meas-perimeter-rect': [...weighted('legacy', 1, 3), ...weighted('mixed-units', 2, 1)],
  'meas-area-square': [...weighted('legacy', 1, 3), ...weighted('from-perimeter', 3, 1)],
  // Question-variety M4: the seven ladder skills get a measured-object
  // situation (length-objects.ts) at every tier, half of the draws.
  ...Object.fromEntries(
    [
      'meas-len-ladder',
      'meas-len-convert',
      'meas-len-convert-far',
      'meas-len-compare',
      'meas-len-order',
      'meas-len-choose-unit',
      'meas-len-mixed',
    ].map((id) => [id, [...weighted('legacy', 1, 1), ...weighted('story', 1, 1)]]),
  ),
};

/** Draw one form for a skill (throws for skills without a form table). */
export function pickLengthForm(rng: Rng, tier: SkillTier, skillId: string): LengthForm {
  const table = LENGTH_FORMS[skillId];
  if (!table) throw new Error(`length-forms: no form table for skill "${skillId}"`);
  return pickForm(rng, tier, table);
}
