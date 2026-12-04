// Math plan Phase 11 forms of three geometry skills, drawn by the dialog only (the valley board
// keeps the legacy items): name a cylinder / sphere among four solids (B7, B43 via B21), name
// the vertices and sides of a lettered figure and use "opposite sides of a rectangle are
// equal" (B19), and a circle that fits in a square (B22 via B17). The picker is the frozen
// `pickForm` (one rng draw per call); `legacy` twice keeps the old item the most common one.
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { geoRadiusDiameter } from './circle-generators';
import { circleInSquareForm } from './circle-in-square-generators';
import type { GeoGenerator } from './geo-scene-types';
import { roundSolidsForm } from './round-solid-generators';
import { geoShapeClassify } from './shape-generators';
import { nameSidesForm, nameVerticesForm, rectOppositeForm } from './shape-parts-generators';
import { geoSolidIdentify } from './solid-generators';

type SolidForm = 'legacy' | 'round-solids';
type ShapeForm = 'legacy' | 'name-vertices' | 'name-sides' | 'rect-opposite';
type CircleForm = 'legacy' | 'circle-in-square';

const row = <F>(form: F, minTier: SkillTier): FormOption<F> => ({ form, minTier });

export const SOLID_FORMS: readonly FormOption<SolidForm>[] = [
  row('legacy', 1),
  row('round-solids', 1),
];

export const SHAPE_FORMS: readonly FormOption<ShapeForm>[] = [
  row('legacy', 1),
  row('legacy', 1),
  row('name-vertices', 1),
  row('name-sides', 2),
  row('rect-opposite', 3),
];

export const CIRCLE_FORMS: readonly FormOption<CircleForm>[] = [
  row('legacy', 1),
  row('legacy', 1),
  row('circle-in-square', 2),
];

export const geoSolidIdentifyForms: GeoGenerator = (rng, tier) =>
  pickForm(rng, tier, SOLID_FORMS) === 'round-solids'
    ? roundSolidsForm(rng, tier)
    : geoSolidIdentify(rng, tier);

export const geoShapeClassifyForms: GeoGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, SHAPE_FORMS);
  if (form === 'name-vertices') return nameVerticesForm(rng, tier);
  if (form === 'name-sides') return nameSidesForm(rng, tier);
  if (form === 'rect-opposite') return rectOppositeForm(rng, tier);
  return geoShapeClassify(rng, tier);
};

export const geoRadiusDiameterForms: GeoGenerator = (rng, tier) =>
  pickForm(rng, tier, CIRCLE_FORMS) === 'circle-in-square'
    ? circleInSquareForm(rng, tier)
    : geoRadiusDiameter(rng, tier);
