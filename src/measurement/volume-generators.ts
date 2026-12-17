// KNTT T1 B31 Gam (balance with weights), B32 Mi-li-lít (jug with marks, syrup by the spoonful),
// B33 Nhiệt độ (read, compare places, how much colder). Every amount <= 100 (no kg / l).

import type { GeoGenerator } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep, scene } from '../geometry/geometry-distractors';
import { pick, randInt } from '../learning/seeded-rng';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import { compareMixedForm, convertForm, unitExprForm } from './mass-volume-convert-generators';
import { estimateForm } from './mass-volume-estimate-generators';
import { pickMassVolumeForm } from './mass-volume-forms';
import { JUG_SETS } from './measurement-ranges';
import { pickJugsForm } from './volume-pick-jugs';

const jug = (capacity: number, marks: number, level: number) =>
  scene({ kind: 'jug', capacity, marks, level }, 32);

export const measMl: GeoGenerator = (rng, tier) => {
  const form = pickMassVolumeForm(rng, tier, 'meas-ml');
  if (form === 'convert') return convertForm(rng, 'meas-ml', tier);
  if (form === 'compare-mixed') return compareMixedForm(rng, 'meas-ml', tier);
  if (form === 'estimate') return estimateForm(rng, 'meas-ml', tier);
  const { capacity, marks } = pick(rng, JUG_SETS[tier]);
  const per = capacity / marks;
  if (tier === 1) {
    const level = randInt(rng, 1, marks - 1);
    const story = ref('jugRead', { capacity, marks });
    return geoItem(
      'meas-ml',
      tier,
      story,
      [numberStep(ref('askWaterMl'), level * per)],
      jug(capacity, marks, level),
      'ml',
    );
  }
  if (tier === 2) {
    const level = randInt(rng, 1, marks - 1);
    const steps = [
      numberStep(ref('askPerMark'), per),
      qtyChoiceStep(rng, ref('askWaterMl'), level * per, 'ml', [
        { value: level, misconception: 'count-marks' },
        { value: per, misconception: 'one-step-only' },
        { value: level * 10, misconception: 'wrong-step' },
      ]),
    ];
    const story = ref('jugMarks', { capacity, marks });
    return geoItem('meas-ml', tier, story, steps, jug(capacity, marks, level), 'ml', [
      per,
      level * per,
    ]);
  }
  // Tier 3: spoonfuls of syrup out of the bottle, then what is left. A
  // spoon holds 5, 10 or 15 ml; a cup of water would be about 200 ml.
  const level = randInt(rng, 3, marks);
  const total = level * per;
  const cups = randInt(rng, 2, 4);
  const cupMl = 5 * randInt(rng, 1, Math.min(3, Math.floor((total - 5) / cups / 5)));
  const poured = cups * cupMl;
  const steps = [
    numberStep(ref('askPoured'), poured),
    qtyChoiceStep(rng, ref('askLeftMl'), total - poured, 'ml', [
      { value: total - cupMl, misconception: 'one-step-only' },
      { value: poured, misconception: 'wrong-step' },
    ]),
  ];
  const story = ref('jugPour', { total, cups, per: cupMl });
  return geoItem('meas-ml', tier, story, steps, jug(capacity, marks, level), 'ml', [
    poured,
    total - poured,
  ]);
};

/** B32 second skill: add / subtract millilitres (the first skill reads one jug). */
export const measMlCalc: GeoGenerator = (rng, tier) => {
  const form = pickMassVolumeForm(rng, tier, 'meas-ml-calc');
  if (form === 'convert') return convertForm(rng, 'meas-ml-calc', tier);
  if (form === 'compare-mixed') return compareMixedForm(rng, 'meas-ml-calc', tier);
  if (form === 'unit-expr') return unitExprForm(rng, 'meas-ml-calc', tier);
  if (form === 'pick-jugs') return pickJugsForm(rng, 'meas-ml-calc', tier);
  if (form === 'estimate') return estimateForm(rng, 'meas-ml-calc', tier);
  // One 100 ml jug with 10 ml marks, so the scene level is always a whole mark.
  const jug100 = (total: number) => jug(100, 10, total / 10);
  const pair = (maxTotal: number): [number, number] => {
    const a = 10 * randInt(rng, 1, maxTotal / 10 - 1);
    const b = 10 * randInt(rng, 1, (maxTotal - a) / 10);
    return [a, b];
  };
  if (tier === 1) {
    const [a, b] = pair(100);
    return geoItem(
      'meas-ml-calc',
      tier,
      ref('mlAdd', { a, b }),
      [numberStep(ref('askMlTotal'), a + b)],
      jug100(a + b),
      'ml',
    );
  }
  if (tier === 2) {
    let [a, b] = pair(100);
    while (a === b) [a, b] = pair(100);
    const steps = [
      qtyChoiceStep(rng, ref('askMlDiff'), Math.abs(a - b), 'ml', [
        { value: a + b, misconception: 'wrong-step' },
        { value: a, misconception: 'one-step-only' },
      ]),
    ];
    return geoItem(
      'meas-ml-calc',
      tier,
      ref('mlDiff', { a, b }),
      steps,
      jug100(Math.max(a, b)),
      'ml',
    );
  }
  // Tier 3: pour more, then what is missing to fill the 100 ml jug.
  const [a, b] = pair(90);
  const total = a + b;
  const steps = [
    numberStep(ref('askMlTotal'), total),
    qtyChoiceStep(rng, ref('askMlMissing'), 100 - total, 'ml', [
      { value: total, misconception: 'wrong-step' },
      { value: a, misconception: 'one-step-only' },
    ]),
  ];
  return geoItem('meas-ml-calc', tier, ref('mlFill', { a, b }), steps, jug100(total), 'ml', [
    total,
    100 - total,
  ]);
};
