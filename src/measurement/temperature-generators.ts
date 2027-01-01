// KNTT T1 B31 Gam (balance with weights), B32 Mi-li-lít (jug with marks, pouring into cups),
// B33 Nhiệt độ (read, compare places, how much colder). Every amount <= 100 (no kg / l).

import type { GeoGenerator } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { estimateForm } from './mass-volume-estimate-generators';
import { pickMassVolumeForm } from './mass-volume-forms';
import { pickOptions, twoNouns } from './measurement-distractors';
import { PLACE_TEMP, PLACES } from './measurement-ranges';

/** A multiple of 5 inside [lo, hi] (R254: per-place ranges, e.g. Lào Cai tops at 38). */
const multipleOf5In = (rng: Rng, lo: number, hi: number) =>
  5 * randInt(rng, Math.ceil(lo / 5), Math.floor(hi / 5));

/** The degrees of a place on a day that is as warm for it (0 to 1 up its own range) as for every
 * other place of the table, give or take 2: Sa Pa at 5 °C never stands beside Lào Cai at 38 °C. */
const onOneDay = (rng: Rng, warmth: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, Math.round(lo + warmth * (hi - lo)) + randInt(rng, -2, 2)));

/** One value per place on one and the same day, each inside its own range. Two places are at least
 * 2 °C apart, so that no single mark decides which one is hotter: a value too near to another one
 * gives way to the nearest free one. Every range is 15 wide or more and two other places block six
 * values at the most, so there is always a free one. */
const distinctPerPlace = (rng: Rng, places: readonly string[]): number[] => {
  const warmth = rng();
  const values: number[] = [];
  for (const place of places) {
    const [lo, hi] = PLACE_TEMP[place] ?? [5, 40];
    const wished = onOneDay(rng, warmth, lo, hi);
    const free = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
      .filter((v) => values.every((other) => Math.abs(other - v) >= 2))
      .sort((a, b) => Math.abs(a - wished) - Math.abs(b - wished));
    values.push(free[0] ?? wished);
  }
  return values;
};

export const measTemperature: GeoGenerator = (rng, tier) => {
  const form = pickMassVolumeForm(rng, tier, 'meas-temperature');
  if (form === 'estimate') return estimateForm(rng, 'meas-temperature', tier);
  if (tier === 1) {
    // Review fix: the thermometer is labelled with a place from PLACES, not a
    // letter — relabelling A/B/C is not a new question for the child (same
    // thermometer, same reading). R254: the reading is a multiple of 5 inside
    // that place's own range (7 + 6 + 5 + 5 + 4 + 4 = 31 prompts).
    const place = pick(rng, PLACES);
    const [lo, hi] = PLACE_TEMP[place] ?? [5, 40];
    const value = multipleOf5In(rng, lo, hi);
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
    const values = distinctPerPlace(rng, places);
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
  // Tier 3: noon -> evening, the drop is 3–12 °C (R254: a 5–30 °C drop is
  // not a real evening cooling). No place is named, so the noon range is
  // the union over places.
  const drop = randInt(rng, 3, 12);
  const noon = randInt(rng, 25, 40);
  const night = noon - drop;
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
  if (tier === 1) {
    const [x, y] = twoNouns(rng, PLACES);
    const [a, b] = distinctPerPlace(rng, [x, y]);
    const readings = [
      { label: x, value: a as number },
      { label: y, value: b as number },
    ];
    const s = scene({ kind: 'thermometers', minorStep: 1, readings }, 32);
    return geoItem(
      'meas-temperature-compare',
      tier,
      ref('tempCompare'),
      [numberStep(ref('askTempDiff'), Math.abs((a as number) - (b as number)))],
      s,
      'degC',
    );
  }
  if (tier === 2) {
    const places = shuffle(rng, PLACES).slice(0, 3);
    const temps = distinctPerPlace(rng, places);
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
      numberStep(ref('askTempHotColdDiff'), Math.max(...temps) - Math.min(...temps)),
    ];
    return geoItem('meas-temperature-compare', tier, ref('tempHotDiff'), steps, s, 'degC');
  }
  // Tier 3: two places, noon -> evening drops; which drop is bigger, by how much.
  // R254: each drop is 3–12 °C and each noon sits inside its own place's
  // range, high enough that the evening stays in range too.
  const [x, y] = twoNouns(rng, PLACES);
  const dropPair = (): [number, number, number, number] => {
    const warmth = rng();
    const dx = randInt(rng, 3, 12);
    const dy = randInt(rng, 3, 12);
    const [xLo, xHi] = PLACE_TEMP[x] ?? [5, 40];
    const [yLo, yHi] = PLACE_TEMP[y] ?? [5, 40];
    const a = onOneDay(rng, warmth, xLo + dx, xHi);
    const c = onOneDay(rng, warmth, yLo + dy, yHi);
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
