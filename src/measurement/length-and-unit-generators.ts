// KNTT T1 B30 Mi-li-mét: reading a ruler, 1 cm = 10 mm, and the book's trap "con kiến 3 cm,
// con ve 3 mm": comparing numbers without looking at the unit. Only cm ↔ mm (author cap 100).

import type { GeoGenerator, GeoItem } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { OBJECTS, rulerObjects } from './length-everyday-objects';
import { pickLengthForm } from './length-forms';
import { LONG_NOUNS, nounLabel, pickOptions } from './measurement-distractors';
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

const ruler = (fromMm: number, toMm: number, showMmLabels = false) =>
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

/** R297 (4a): the noun must fit the number — pick from LONG_NOUNS the cm
 * objects whose true range contains the length (in millimetres), excluding
 * `exclude` so the two nouns of one item are never the same. Callers pick
 * the more constrained noun first: at 10–19 mm only the button fits, so
 * that side is picked before the other (whose range always holds at least
 * two nouns). */
function pickFittingNoun(rng: Rng, mm: number, exclude?: string): string {
  const candidates = LONG_NOUNS.filter((item) => {
    const o = OBJECTS.find((e) => e.item === item);
    return o !== undefined && o.lo * 10 <= mm && mm <= o.hi * 10 && item !== exclude;
  });
  return pick(rng, candidates);
}

/** Tier 2: which is longer, a cm or b mm? b is a bigger number than a, so units decide. */
function compareItem(rng: Rng) {
  const a = randInt(rng, 2, 9);
  const equal = rng() < 0.25;
  // R297 (4a): b is at least 10 mm — the smallest fitting noun (button/coin)
  // is 10 mm long — so no "stamp 9 cm" or "button 92 mm" ever appears.
  const lo = Math.max(10, a + 1);
  const b = equal
    ? 10 * a
    : pick(
        rng,
        Array.from({ length: 99 - lo }, (_, i) => lo + i).filter((n) => n !== 10 * a),
      );
  // R297 (4a): y (the mm noun) is picked first — at 10–19 mm only the
  // button fits, so it must be claimed before x excludes it.
  const y = pickFittingNoun(rng, b);
  const x = pickFittingNoun(rng, 10 * a, y);
  const winner = 10 * a === b ? 'same' : 10 * a > b ? 'x' : 'y';
  // Comparing the bare numbers picks y (b > a): that is the "ignore the unit" option.
  const options = pickOptions(rng, [
    { label: nounLabel(x), correct: winner === 'x', misconception: 'wrong-step' },
    { label: nounLabel(y), correct: winner === 'y', misconception: 'ignore-unit' },
    { label: ref('sameLength'), correct: winner === 'same', misconception: 'near-miss' },
  ]);
  const step: ReasoningStep = { kind: 'choice', prompt: ref('askLonger'), options };
  const s = scene({ kind: 'ruler', maxCm: RULER_MAX_CM, fromMm: 0, toMm: b });
  return geoItem('meas-mm-convert', 2, ref('compareCmMm', { a, b, x, y }), [step], s, null, [
    10 * a,
  ]);
}

export const measMmConvert: GeoGenerator = (rng, tier) => {
  if (tier === 2) return compareItem(rng);
  if (tier === 1) {
    // R112: four small nouns so each T1 question feels different (the 20
    // conversion pairs themselves are curriculum-bound — see plan.md T2).
    // R129: the noun must fit the number — pick from OBJECTS the cm objects
    // whose range contains n, so no "pencil 2 cm" (every n in 1–10 has at
    // least one: 1 → button, 10 → leaf/crayon/cup/candle). The T1 number
    // range itself is unchanged.
    const n = randInt(rng, 1, RULER_MAX_CM);
    const candidates = OBJECTS.filter((o) => o.unit === 'cm' && o.lo <= n && n <= o.hi);
    const item = pick(rng, candidates).item;
    const s = ruler(0, n * 10);
    if (rng() < 0.5)
      return geoItem(
        'meas-mm-convert',
        tier,
        ref('cmToMm', { item, n }),
        [numberStep(ref('askNumber'), n * 10)],
        s,
        'mm',
      );
    const m = n * 10;
    return geoItem(
      'meas-mm-convert',
      tier,
      ref('mmToCm', { item, m }),
      [numberStep(ref('askNumber'), n)],
      s,
      'cm',
    );
  }
  // Tier 3: convert first, then the difference in mm.
  const a = randInt(rng, 2, 9);
  // R297 (4a): b is at least 10 mm, and each noun fits its own length.
  const b = randInt(rng, 10, 10 * a - 1);
  // R297 (4a): y (the mm noun) is picked first — at 10–19 mm only the
  // button fits, so it must be claimed before x excludes it.
  const y = pickFittingNoun(rng, b);
  const x = pickFittingNoun(rng, 10 * a, y);
  const diff = 10 * a - b;
  const steps = [
    numberStep(ref('askToMm', { a }), 10 * a),
    qtyChoiceStep(rng, ref('askDiffMm', { x, y }), diff, 'mm', [
      { value: Math.abs(b - a), misconception: 'ignore-unit' },
      { value: 10 * a, misconception: 'one-step-only' },
    ]),
  ];
  const s = scene({ kind: 'ruler', maxCm: RULER_MAX_CM, fromMm: 0, toMm: b });
  return geoItem('meas-mm-convert', tier, ref('diffCmMm', { a, b, x, y }), steps, s, 'mm', [
    10 * a,
    diff,
  ]);
};
