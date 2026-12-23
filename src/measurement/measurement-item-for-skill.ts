// One entry point for the measurement workshop (phase 07): a meas-* skill id + rng + tier -> item.
import type { GeoGenerator, GeoItem } from '../geometry/geo-scene-types';
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { measAreaCountForms } from './area-cm2-generators';
import { measAreaCount, measAreaEqual } from './area-count-generators';
import { measAreaRect, measAreaSquare } from './area-square-generators';
import { measKgRead } from './kilogram-scale-generators';
import { measMmConvert, measRulerRead } from './length-and-unit-generators';
import { measMmConvertForms, measRulerReadForms } from './length-ruler-mm-story-forms';
import { measAreaEqualForms, measAreaRectForms, measWpFenceForms } from './m3-measurement-forms';
import { measPerimeterPolygonForms, measPerimeterRectForms } from './m3-perimeter-forms';
import { measTemperatureCompareForms } from './m3-temperature-forms';
import { measGram, measGramCalc } from './mass-generators';
import {
  measPerimeterPolygon,
  measPerimeterRect,
  measPerimeterSquare,
  measWpFence,
} from './perimeter-generators';
import { measTemperature, measTemperatureCompare } from './temperature-generators';
import { measMl, measMlCalc } from './volume-generators';

const GENERATORS: Readonly<Record<string, GeoGenerator>> = {
  'meas-ruler-read': measRulerRead,
  'meas-mm-convert': measMmConvert,
  'meas-gram': measGram,
  'meas-gram-calc': measGramCalc,
  'meas-ml': measMl,
  'meas-ml-calc': measMlCalc,
  'meas-temperature': measTemperature,
  'meas-temperature-compare': measTemperatureCompare,
  'meas-perimeter-polygon': measPerimeterPolygon,
  'meas-perimeter-rect': measPerimeterRect,
  'meas-perimeter-square': measPerimeterSquare,
  'meas-area-count': measAreaCount,
  'meas-area-equal': measAreaEqual,
  'meas-area-rect': measAreaRect,
  'meas-area-square': measAreaSquare,
  'meas-wp-fence': measWpFence,
};

/** Skills only the lesson and daily dialog ask: the workshop has no station for them. */
const DIALOG_ONLY: Readonly<Record<string, GeoGenerator>> = {
  'meas-kg-read': measKgRead,
};

/** The measurement skills (catalog order) that have a generator and a place in the workshop. */
export const MEASUREMENT_SKILLS: readonly string[] = Object.keys(GENERATORS);

/** Every measurement skill the lesson and daily dialog ask. */
export const DIALOG_MEASUREMENT_SKILLS: readonly string[] = [
  ...MEASUREMENT_SKILLS,
  ...Object.keys(DIALOG_ONLY),
];

export const isMeasurementSkill = (id: string): boolean => id in GENERATORS || id in DIALOG_ONLY;

/** Math plan Phase 11: cm² forms only the dialog draws (the workshop tiles a floor instead). */
const DIALOG_FORMS: Readonly<Record<string, GeoGenerator>> = {
  'meas-area-count': measAreaCountForms,
  // Question-variety M4: a named child measures (ruler, cm ↔ mm T2+).
  'meas-ruler-read': measRulerReadForms,
  'meas-mm-convert': measMmConvertForms,
  // Question-variety M3: second situations (dialog only; the workshop keeps the
  // legacy items, so its digests stay pinned).
  'meas-perimeter-polygon': measPerimeterPolygonForms,
  'meas-perimeter-rect': measPerimeterRectForms,
  'meas-wp-fence': measWpFenceForms,
  'meas-temperature-compare': measTemperatureCompareForms,
  'meas-area-equal': measAreaEqualForms,
  'meas-area-rect': measAreaRectForms,
};

/** The item the lesson / daily dialog shows. Pure and deterministic for a seeded `rng`;
 * throws for skills without a measurement generator. */
export function measurementItemForSkill(id: string, rng: Rng, tier: SkillTier): GeoItem {
  const generate = DIALOG_ONLY[id] ?? DIALOG_FORMS[id] ?? GENERATORS[id];
  if (!generate) throw new Error(`measurement: no generator for skill "${id}"`);
  return generate(rng, tier);
}

/** The item the workshop shows; never a dialog-only form. */
export function workshopItemForSkill(id: string, rng: Rng, tier: SkillTier): GeoItem {
  const generate = GENERATORS[id];
  if (!generate) throw new Error(`workshop: no generator for skill "${id}"`);
  return generate(rng, tier);
}
