// Mass/volume forms (Math plan Phase 4): the `meas-gram*` / `meas-ml*` /
// `meas-temperature` skills show in several forms — `legacy` (the balance /
// jug / thermometer reading the skill had), `convert` (kg↔g, l↔ml, T1+),
// `compare-mixed` (1 kg ☐ n g, T2+), `unit-expr` (two-operation expressions
// with units, T2+ in `-calc`), `pick-weights` (choose two weights, T3 in
// `meas-gram-calc`) and `estimate` (the reasonable measure, T1+). The picker
// is the frozen `pickForm` (Phase 1): one rng draw per call, uniform among
// eligible rows, so a form's weight IS its row count — legacy ×3 at T1 so the
// core reading still dominates the first tier (3/5). At higher tiers the new
// forms share the draw, so legacy is NOT ≥ 1/2 everywhere (R251): T2
// meas-gram / meas-ml 3/6, `-calc` 3/7; T3 meas-gram / meas-ml 3/6,
// meas-gram-calc 3/8, meas-ml-calc 3/8 (pick-jugs joined pick-weights).

import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';

export type MassVolumeForm =
  | 'legacy'
  | 'convert'
  | 'compare-mixed'
  | 'unit-expr'
  | 'pick-weights'
  | 'pick-jugs'
  | 'estimate';

/** Repeat a form entry N times (table weight, R235): pickForm draws uniformly
 * among eligible entries, so repeats ARE the weight. */
const weighted = (
  form: MassVolumeForm,
  minTier: SkillTier,
  count: number,
): FormOption<MassVolumeForm>[] => Array.from({ length: count }, () => ({ form, minTier }));

export const MASS_FORMS: Readonly<Record<string, readonly FormOption<MassVolumeForm>[]>> = {
  'meas-gram': [
    ...weighted('legacy', 1, 3),
    ...weighted('convert', 1, 1),
    ...weighted('estimate', 1, 1),
    ...weighted('compare-mixed', 2, 1),
  ],
  'meas-gram-calc': [
    ...weighted('legacy', 1, 3),
    ...weighted('convert', 1, 1),
    ...weighted('estimate', 1, 1),
    ...weighted('compare-mixed', 2, 1),
    ...weighted('unit-expr', 2, 1),
    ...weighted('pick-weights', 3, 1),
  ],
  'meas-ml': [
    ...weighted('legacy', 1, 3),
    ...weighted('convert', 1, 1),
    ...weighted('estimate', 1, 1),
    ...weighted('compare-mixed', 2, 1),
  ],
  'meas-ml-calc': [
    ...weighted('legacy', 1, 3),
    ...weighted('convert', 1, 1),
    ...weighted('estimate', 1, 1),
    ...weighted('compare-mixed', 2, 1),
    ...weighted('unit-expr', 2, 1),
    ...weighted('pick-jugs', 3, 1),
  ],
  'meas-temperature': [...weighted('legacy', 1, 3), ...weighted('estimate', 1, 1)],
};

/** Pick the form for one item of `skillId` (one rng draw, see item-form-picker). */
export const pickMassVolumeForm = (rng: Rng, tier: SkillTier, skillId: string): MassVolumeForm =>
  pickForm(rng, tier, MASS_FORMS[skillId] as readonly FormOption<MassVolumeForm>[]);
