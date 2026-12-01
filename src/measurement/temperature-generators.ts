// KNTT T1 B31 Gam (balance with weights), B32 Mi-li-lít (jug with marks, pouring into cups),
// B33 Nhiệt độ (read, compare places, how much colder). Every amount <= 100 (no kg / l).

import type { GeoGenerator } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep, scene } from '../geometry/geometry-distractors';
import { pick, randInt, shuffle } from '../learning/seeded-rng';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { estimateForm } from './mass-volume-estimate-generators';
import { pickMassVolumeForm } from './mass-volume-forms';
import { pickOptions, twoNouns } from './measurement-distractors';
import { PLACES, TEMP_RANGE } from './measurement-ranges';

export const measTemperature: GeoGenerator = (rng, tier) => {
  const form = pickMassVolumeForm(rng, tier, 'meas-temperature');
  if (form === 'estimate') return estimateForm(rng, 'meas-temperature', tier);
  const [lo, hi] = TEMP_RANGE;
  if (tier === 1) {
    const value = 5 * randInt(rng, lo / 5, hi / 5);
    // Review fix: the thermometer is labelled with a place from PLACES, not a
    // letter — relabelling A/B/C is not a new question for the child (same
    // thermometer, same reading), a place is (6 places × 8 values = 48).
    const place = pick(rng, PLACES);
    const s = scene(
      { kind: 'thermometers', minorStep: 5, readings: [{ label: place, value }] },
      32,
    );
    return geoItem(
      'meas-temperature',
      tier,
      ref('tempRead'),
      [numberStep(ref('askTemp', { place }), value)],
      s,
      'degC',
    );
  }
  if (tier === 2) {
    const places = shuffle(rng, PLACES).slice(0, 3);
    const values = shuffle(
      rng,
      Array.from({ length: hi - lo + 1 }, (_, i) => lo + i),
    ).slice(0, 3);
    const hottest = rng() < 0.5;
    const best = hottest ? Math.max(...values) : Math.min(...values);
    const worst = hottest ? Math.min(...values) : Math.max(...values);
    const options = pickOptions(
      rng,
      places.map((l, i) => ({
        label: ref('letter', { l }),
        correct: values[i] === best,
        misconception: values[i] === worst ? ('wrong-step' as const) : ('near-miss' as const),
      })),
    );
    const readings = places.map((label, i) => ({ label, value: values[i] as number }));
    const s = scene({ kind: 'thermometers', minorStep: 1, readings }, 32);
    const steps: ReasoningStep[] = [
      { kind: 'choice', prompt: ref(hottest ? 'askHottest' : 'askColdest'), options },
    ];
    return geoItem(
      'meas-temperature',
      tier,
      ref(hottest ? 'tempHottest' : 'tempColdest'),
      steps,
      s,
      null,
    );
  }
  const noon = randInt(rng, 25, hi);
  const night = randInt(rng, lo + 5, noon - 5);
  const drop = noon - night;
  const steps = [
    qtyChoiceStep(rng, ref('askDrop'), drop, 'degC', [
      { value: noon + night, misconception: 'wrong-step' },
      { value: night, misconception: 'one-step-only' },
    ]),
  ];
  const readings = [
    { label: 'A', value: noon },
    { label: 'B', value: night },
  ];
  const s = scene({ kind: 'thermometers', minorStep: 1, readings }, 32);
  return geoItem('meas-temperature', tier, ref('tempDrop', { noon, night }), steps, s, 'degC', [
    drop,
  ]);
};

/** B33 second skill: differences between places / drops (the first skill reads one place). */
export const measTemperatureCompare: GeoGenerator = (rng, tier) => {
  const [lo, hi] = TEMP_RANGE;
  if (tier === 1) {
    const [x, y] = twoNouns(rng, PLACES);
    const a = randInt(rng, lo, hi);
    let b = randInt(rng, lo, hi);
    while (b === a) b = randInt(rng, lo, hi);
    const readings = [
      { label: x, value: a },
      { label: y, value: b },
    ];
    const s = scene({ kind: 'thermometers', minorStep: 1, readings }, 32);
    return geoItem(
      'meas-temperature-compare',
      tier,
      ref('tempCompare'),
      [numberStep(ref('askTempDiff'), Math.abs(a - b))],
      s,
      'degC',
    );
  }
  if (tier === 2) {
    const places = shuffle(rng, PLACES).slice(0, 3);
    const temps = shuffle(
      rng,
      Array.from({ length: hi - lo + 1 }, (_, i) => lo + i),
    ).slice(0, 3);
    const options = pickOptions(
      rng,
      places.map((l, i) => ({
        label: ref('letter', { l }),
        correct: temps[i] === Math.max(...temps),
        misconception:
          temps[i] === Math.min(...temps) ? ('wrong-step' as const) : ('near-miss' as const),
      })),
    );
    const readings = places.map((label, i) => ({ label, value: temps[i] as number }));
    const s = scene({ kind: 'thermometers', minorStep: 1, readings }, 32);
    const steps: ReasoningStep[] = [
      { kind: 'choice', prompt: ref('askHottest'), options },
      numberStep(ref('askTempDiff'), Math.max(...temps) - Math.min(...temps)),
    ];
    return geoItem('meas-temperature-compare', tier, ref('tempHotDiff'), steps, s, 'degC');
  }
  // Tier 3: two places, noon -> evening drops; which drop is bigger, by how much.
  const [x, y] = twoNouns(rng, PLACES);
  const dropPair = (): [number, number, number, number] => {
    const a = randInt(rng, 25, hi);
    const dx = randInt(rng, 5, 20);
    const c = randInt(rng, 25, hi);
    const dy = randInt(rng, 5, 20);
    return [a, a - dx, c, c - dy];
  };
  let [a, b, c, d] = dropPair();
  while (a - b === c - d) [a, b, c, d] = dropPair();
  const [dx, dy] = [a - b, c - d];
  const options = pickOptions(rng, [
    { label: ref('letter', { l: x }), correct: dx > dy, misconception: 'wrong-step' },
    { label: ref('letter', { l: y }), correct: dy > dx, misconception: 'wrong-step' },
    { label: ref('sameDrop'), correct: false, misconception: 'near-miss' },
  ]);
  const readings = [
    { label: 'A', value: a },
    { label: 'B', value: b },
    { label: 'C', value: c },
    { label: 'D', value: d },
  ];
  const s = scene({ kind: 'thermometers', minorStep: 1, readings }, 32);
  const steps: ReasoningStep[] = [
    { kind: 'choice', prompt: ref('askBiggerDrop'), options },
    numberStep(ref('askDropDiff'), Math.abs(dx - dy)),
  ];
  return geoItem(
    'meas-temperature-compare',
    tier,
    ref('tempDropCompare', { x, y, a, b, c, d }),
    steps,
    s,
    'degC',
    [dx, dy],
  );
};
