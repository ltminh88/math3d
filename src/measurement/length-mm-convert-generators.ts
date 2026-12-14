// KNTT T1 B30 Mi-li-mét: converting cm ↔ mm and comparing a cm length with a mm one.

import type { GeoGenerator } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { OBJECTS } from './length-everyday-objects';
import { ruler } from './length-ruler-read-generators';
import { LONG_NOUNS, nounLabel, pickOptions } from './measurement-distractors';
import { RULER_MAX_CM } from './measurement-ranges';

/** R297 (4a): the noun must fit the number — pick from LONG_NOUNS the cm
 * objects whose true range contains the length (in millimetres), excluding
 * `exclude` so the two nouns of one item are never the same. Callers pick
 * the more constrained noun first: at 20–29 mm only the stamp fits, so
 * that side is picked before the other (whose range always holds at least
 * two nouns). A button or a coin is never called "dài". */
function pickFittingNoun(rng: Rng, mm: number, exclude?: string): string {
  const candidates = LONG_NOUNS.filter((item) => {
    const o = OBJECTS.find((e) => e.item === item);
    return o !== undefined && o.lo * 10 <= mm && mm <= o.hi * 10 && item !== exclude;
  });
  return pick(rng, candidates);
}

/** Tier 2: which is longer, a cm or b mm? b is a bigger number than a, so units decide. */
function compareItem(rng: Rng) {
  // a starts at 3 cm: at 2 cm only the stamp fits, and the two nouns differ.
  const a = randInt(rng, 3, 9);
  const equal = rng() < 0.25;
  // b is at least 20 mm — the smallest fitting noun (a stamp) is 20 mm
  // long — so no "stamp 9 cm" or "stamp 12 mm" ever appears.
  const lo = Math.max(20, a + 1);
  const b = equal
    ? 10 * a
    : pick(
        rng,
        Array.from({ length: 99 - lo }, (_, i) => lo + i).filter((n) => n !== 10 * a),
      );
  // y (the mm noun) is picked first — at 20–29 mm only the stamp fits,
  // so it must be claimed before x excludes it.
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
    // The noun must fit the number — pick from OBJECTS the cm objects
    // whose range contains n, so no "pencil 2 cm" (every n in 2–10 has at
    // least one: 2 → stamp, 10 → leaf/crayon/candle). No 1 cm object is
    // called "dài", so the T1 number starts at 2.
    const n = randInt(rng, 2, RULER_MAX_CM);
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
  const a = randInt(rng, 3, 9);
  // b is at least 20 mm (a stamp), and each noun fits its own length.
  const b = randInt(rng, 20, 10 * a - 1);
  // y (the mm noun) is picked first — at 20–29 mm only the stamp fits,
  // so it must be claimed before x excludes it.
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
