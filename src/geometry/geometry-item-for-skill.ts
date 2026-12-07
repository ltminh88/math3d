// One entry point for the geometry valley (phase 06): a geo-* skill id + rng + tier -> item.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { geoCountRightAngles, geoRightAngle } from './angle-generators';
import { geoCircleParts, geoRadiusDiameter } from './circle-generators';
import { geoCollinear } from './collinear-point-generators';
import type { GeoGenerator, GeoItem } from './geo-scene-types';
import {
  geoCirclePartsForms,
  geoCollinearForms,
  geoCountRightAnglesForms,
  geoRightAngleForms,
  geoShapeCountForms,
} from './m3-geometry-forms';
import { geoMidpoint, geoMidpointLength } from './midpoint-generators';
import { geoPolylineLength } from './polyline-length-generators';
import { geoShapeClassify, geoShapeCount } from './shape-generators';
import { geoSolidIdentify, geoSolidParts } from './solid-generators';
import {
  geoRadiusDiameterForms,
  geoShapeClassifyForms,
  geoSolidIdentifyForms,
} from './solids-shapes-circle-forms';

const GENERATORS: Readonly<Record<string, GeoGenerator>> = {
  'geo-midpoint': geoMidpoint,
  'geo-midpoint-length': geoMidpointLength,
  'geo-circle-parts': geoCircleParts,
  'geo-radius-diameter': geoRadiusDiameter,
  'geo-right-angle': geoRightAngle,
  'geo-count-right-angles': geoCountRightAngles,
  'geo-shape-classify': geoShapeClassify,
  'geo-shape-count': geoShapeCount,
  'geo-solid-identify': geoSolidIdentify,
  'geo-solid-parts': geoSolidParts,
};

/** Math plan Phase 10: `point-path` scenes are drawn by the dialog only (the valley board has
 * no view for them), so these skills stay out of GEOMETRY_SKILLS, which the valley plans from. */
const POINT_PATH_GENERATORS: Readonly<Record<string, GeoGenerator>> = {
  'geo-polyline-length': geoPolylineLength,
  'geo-collinear': geoCollinear,
};

/** The valley's geometry skills (catalog order) that have a generator. */
export const GEOMETRY_SKILLS: readonly string[] = Object.keys(GENERATORS);

/** Geometry skills with a generator that only the dialog draws (lesson + daily practice). */
export const POINT_PATH_SKILLS: readonly string[] = Object.keys(POINT_PATH_GENERATORS);

export const isGeometrySkill = (id: string): boolean =>
  id in GENERATORS || id in POINT_PATH_GENERATORS;

/** Math plan Phase 11: forms only the dialog draws (cylinder/sphere, vertex letters, a circle in
 * a square have no 3D view on the valley board, which keeps the items above). */
const DIALOG_FORMS: Readonly<Record<string, GeoGenerator>> = {
  'geo-radius-diameter': geoRadiusDiameterForms,
  'geo-shape-classify': geoShapeClassifyForms,
  'geo-solid-identify': geoSolidIdentifyForms,
  // Question-variety M3: second situations (dialog only; the valley keeps the
  // legacy items, so its digests stay pinned).
  'geo-circle-parts': geoCirclePartsForms,
  'geo-right-angle': geoRightAngleForms,
  'geo-count-right-angles': geoCountRightAnglesForms,
  'geo-shape-count': geoShapeCountForms,
  'geo-collinear': geoCollinearForms,
};

/** The item the lesson / daily dialog shows. Pure and deterministic for a seeded `rng`;
 * throws for skills without a geometry generator. */
export function geometryItemForSkill(id: string, rng: Rng, tier: SkillTier): GeoItem {
  const generate = DIALOG_FORMS[id] ?? GENERATORS[id] ?? POINT_PATH_GENERATORS[id];
  if (!generate) throw new Error(`geometry: no generator for skill "${id}"`);
  return generate(rng, tier);
}

/** The item the valley board shows (one of GEOMETRY_SKILLS); never a dialog-only form. */
export function valleyItemForSkill(id: string, rng: Rng, tier: SkillTier): GeoItem {
  const generate = GENERATORS[id];
  if (!generate) throw new Error(`valley: no generator for skill "${id}"`);
  return generate(rng, tier);
}
