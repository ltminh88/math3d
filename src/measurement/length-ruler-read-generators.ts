// KNTT T1 B30 Mi-li-mét: reading a ruler, 1 cm = 10 mm, and the book's trap "con kiến 3 cm,
// con ve 3 mm": comparing numbers without looking at the unit. Only cm ↔ mm (author cap 100).

import type { GeoGenerator, GeoItem } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import { rulerObjects } from './length-everyday-objects';
import { pickLengthForm } from './length-forms';
import { RULER_MAX_CM } from './measurement-ranges';

const MAX_MM = RULER_MAX_CM * 10;

/** R295 (B1): pick an object that fits the ruler and the length range it is
 * really drawn in (millimetres). Returns the object key and the overlap of
 * its true range with [loMm, hiMm] — the caller draws inside [lo, hi]. */
function pickRulerObject(
  rng: Rng,
  loMm: number,
  hiMm: number,
): { item: string; lo: number; hi: number } {
  const o = pick(rng, rulerObjects(loMm, hiMm));
  return { item: o.item, lo: Math.max(loMm, o.lo * 10), hi: Math.min(hiMm, o.hi * 10) };
}

export const ruler = (fromMm: number, toMm: number, showMmLabels = false) =>
  scene(
    { kind: 'ruler', maxCm: RULER_MAX_CM, fromMm, toMm, ...(showMmLabels ? { showMmLabels } : {}) },
    32,
  );

export const measRulerRead: GeoGenerator = (rng, tier) => {
  // Math plan Phase 5: one form draw per call (the draw itself shifts the
  // draws after it by one; pinned seeds are regenerated in the same PR).
  if (pickLengthForm(rng, tier, 'meas-ruler-read') === 'choose-drawing')
    return rulerChooseDrawingForm(rng, tier);
  if (tier === 1) {
    // R295 (B1): the object and its cm length both come from the object's
    // true range (2–10 cm on the ruler).
    const { item, lo, hi } = pickRulerObject(rng, 20, MAX_MM);
    const cm = randInt(rng, lo / 10, hi / 10);
    const steps = [numberStep(ref('askLenCm', { item }), cm)];
    return geoItem(
      'meas-ruler-read',
      tier,
      ref('rulerCm', { item }),
      steps,
      ruler(0, cm * 10),
      'cm',
    );
  }
  if (tier === 2) {
    // R295 (B1): mm is a non-multiple of 10 inside the object's true range.
    const { item, lo, hi } = pickRulerObject(rng, 11, MAX_MM - 1);
    const mm = pick(
      rng,
      Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter((n) => n % 10 !== 0),
    );
    const steps = [numberStep(ref('askLenMm', { item }), mm)];
    return geoItem('meas-ruler-read', tier, ref('rulerMm', { item }), steps, ruler(0, mm), 'mm');
  }
  // Tier 3: the object starts at a later mark; reading only its end is the trap.
  // The answer is two number steps (cm part, then mm part) — "6 cm 4 mm".
  // The ruler numbers its mm ticks here (showMmLabels), so the child can read
  // the mm part without counting ticks.
  const from = 10 * randInt(rng, 1, 4);
  // R295 (B1): the length stays inside the object's true range.
  const { item, lo, hi } = pickRulerObject(rng, 5, MAX_MM - from);
  const len = randInt(rng, lo, hi);
  const to = from + len;
  const steps = [
    numberStep(ref('askCmPart'), Math.floor(len / 10)),
    numberStep(ref('askMmPart'), len % 10),
  ];
  return geoItem(
    'meas-ruler-read',
    tier,
    ref('rulerShift', { item }),
    steps,
    ruler(from, to, true),
    'mm',
    [to, from],
  );
};

/** Phase 5 choose-drawing: one ruler, pick its length from the options.
 * T2 reads from 0 (n is 21–89 mm, never a multiple of 10; the slips are one
 * centimetre off either way). T3 starts the object at a later mark, so the
 * end of the object is the trap (read-end-not-length); n is 15 mm or more
 * so n − 10 stays positive. */
function rulerChooseDrawingForm(rng: Rng, tier: SkillTier): GeoItem {
  if (tier === 2) {
    // R295 (B1): n is 21–89 mm, never a multiple of 10, inside the object's
    // true range; the slips are one centimetre off either way.
    const { item, lo, hi } = pickRulerObject(rng, 21, 89);
    const n = pick(
      rng,
      Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter((v) => v % 10 !== 0),
    );
    const step = qtyChoiceStep(rng, ref('askLenChoose'), n, 'mm', [
      { value: n - 10, misconception: 'wrong-step' },
      { value: n + 10, misconception: 'wrong-step' },
    ]);
    return geoItem(
      'meas-ruler-read',
      tier,
      ref('rulerChooseDrawing', { item }),
      [step],
      ruler(0, n),
      'mm',
    );
  }
  const from = 10 * randInt(rng, 1, 4);
  // R295 (B1): n is 15 mm or more (so n − 10 stays positive) and inside the
  // object's true range.
  const { item, lo, hi } = pickRulerObject(rng, 15, MAX_MM - from);
  const n = randInt(rng, lo, hi);
  const to = from + n;
  const step = qtyChoiceStep(rng, ref('askLenChoose'), n, 'mm', [
    { value: to, misconception: 'read-end-not-length' },
    { value: n - 10, misconception: 'wrong-step' },
  ]);
  return geoItem(
    'meas-ruler-read',
    tier,
    ref('rulerChooseDrawing', { item }),
    [step],
    ruler(from, to, true),
    'mm',
  );
}
