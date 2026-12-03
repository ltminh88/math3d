// One entry point for the geometry valley (phase 06): a geo-* skill id + rng + tier -> item.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { geoCountRightAngles, geoRightAngle } from './angle-generators';
import { geoCollinear } from './collinear-point-generators';
import type { GeoGenerator, GeoItem } from './geo-scene-types';
import {
  geoCircleParts,
  geoMidpoint,
  geoMidpointLength,
  geoRadiusDiameter,
} from './midpoint-and-circle-generators';
import { geoPolylineLength } from './polyline-length-generators';
import { geoShapeClassify, geoShapeCount } from './shape-generators';
import { geoSolidIdentify, geoSolidParts } from './solid-generators';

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

/** Pure and deterministic for a seeded `rng`; throws for skills without a geometry generator. */
export function geometryItemForSkill(id: string, rng: Rng, tier: SkillTier): GeoItem {
  const generate = GENERATORS[id] ?? POINT_PATH_GENERATORS[id];
  if (!generate) throw new Error(`geometry: no generator for skill "${id}"`);
  return generate(rng, tier);
}
