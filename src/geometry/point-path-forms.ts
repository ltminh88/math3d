// Point-path forms (Math plan Phase 10): the polyline skill reads the side lengths from the
// text at T1 (the picture shows the path only), from the picture at T2 (plus n equal sides
// → n × a), and at T3 adds cm + mm sides (answer in mm) and comparing two polylines. The
// collinear skill picks the straight triple (T1), judges one claim (T2) and counts the
// straight triples (T3). The picker is the frozen `pickForm` (one rng draw per call).
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';

export type PolylineForm = 'text-sum' | 'scene-sum' | 'equal-sides' | 'mixed-units' | 'compare-two';
export type CollinearForm = 'pick-line' | 'true-false' | 'count-lines';

export const POLYLINE_FORMS: readonly FormOption<PolylineForm>[] = [
  { form: 'text-sum', minTier: 1 },
  { form: 'scene-sum', minTier: 2 },
  { form: 'equal-sides', minTier: 2 },
  { form: 'mixed-units', minTier: 3 },
  { form: 'compare-two', minTier: 3 },
];

export const COLLINEAR_FORMS: readonly FormOption<CollinearForm>[] = [
  { form: 'pick-line', minTier: 1 },
  { form: 'true-false', minTier: 2 },
  { form: 'count-lines', minTier: 3 },
];

export const pickPolylineForm = (rng: Rng, tier: SkillTier): PolylineForm =>
  pickForm(rng, tier, POLYLINE_FORMS);

export const pickCollinearForm = (rng: Rng, tier: SkillTier): CollinearForm =>
  pickForm(rng, tier, COLLINEAR_FORMS);
