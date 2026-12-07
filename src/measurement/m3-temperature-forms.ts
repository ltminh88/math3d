// Same-place form for meas-temperature-compare (question-variety M3), dialog only:
// the workshop keeps drawing the legacy two-place items (its digest is pinned).
// Tier 1 compares two times of day, tier 2 compares three days at noon (any day
// can be the hottest), tier 3 compares two days' noon → evening drops. Drops
// are 3–12 °C and every reading sits inside the place's own range, as in the
// legacy two-place form.
import type { GeoGenerator, GeoItem } from '../geometry/geo-scene-types';
import { geoItem, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { pickOptions } from './measurement-distractors';
import { PLACE_TEMP, PLACES } from './measurement-ranges';
import { measTemperatureCompare } from './temperature-generators';

type StoryForm = 'legacy' | 'story';

const HALF: readonly FormOption<StoryForm>[] = [
  { form: 'legacy', minTier: 1 },
  { form: 'story', minTier: 1 },
];

const DAY_LABELS = ['Thứ hai', 'Thứ ba', 'Thứ tư'] as const;

const temperatureCompareSamePlace = (rng: Rng, tier: SkillTier): GeoItem => {
  const place = pick(rng, PLACES);
  const [lo, hi] = PLACE_TEMP[place] ?? [5, 40];
  if (tier === 1) {
    const morning = randInt(rng, lo, hi - 12);
    const evening = morning + randInt(rng, 3, 12);
    const s = scene(
      {
        kind: 'thermometers',
        minorStep: 1,
        readings: [
          { label: 'Sáng', value: morning },
          { label: 'Tối', value: evening },
        ],
      },
      32,
    );
    return geoItem(
      'meas-temperature-compare',
      tier,
      ref('tempSameDay', { place }),
      [numberStep(ref('askTempDiffDay'), evening - morning)],
      s,
      'degC',
    );
  }
  if (tier === 2) {
    const values: number[] = [];
    while (values.length < 3) {
      const v = randInt(rng, lo, hi);
      if (!values.includes(v)) values.push(v);
    }
    const options = pickOptions(
      rng,
      DAY_LABELS.map((l, i) => ({
        label: ref('letter', { l }),
        correct: values[i] === Math.max(...values),
        misconception:
          values[i] === Math.min(...values) ? ('wrong-step' as const) : ('near-miss' as const),
      })),
    );
    const readings = DAY_LABELS.map((label, i) => ({ label, value: values[i] as number }));
    const s = scene({ kind: 'thermometers', minorStep: 1, readings }, 32);
    const steps: ReasoningStep[] = [
      { kind: 'choice', prompt: ref('askHottestDay'), options },
      numberStep(ref('askTempDiffDays'), Math.max(...values) - Math.min(...values)),
    ];
    return geoItem(
      'meas-temperature-compare',
      tier,
      ref('tempSameDays', { place }),
      steps,
      s,
      'degC',
    );
  }
  const dropPair = (): [number, number, number, number] => {
    const dx = randInt(rng, 3, 12);
    const dy = randInt(rng, 3, 12);
    const a = randInt(rng, lo + dx, hi);
    const c = randInt(rng, lo + dy, hi);
    return [a, a - dx, c, c - dy];
  };
  let [a, b, c, d] = dropPair();
  while (a - b === c - d) [a, b, c, d] = dropPair();
  const [dx, dy] = [a - b, c - d];
  const options = pickOptions(rng, [
    { label: ref('letter', { l: 'Thứ hai' }), correct: dx > dy, misconception: 'wrong-step' },
    { label: ref('letter', { l: 'Thứ ba' }), correct: dy > dx, misconception: 'wrong-step' },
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
    { kind: 'choice', prompt: ref('askBiggerDropDay'), options },
    numberStep(ref('askDropDiffDays'), Math.abs(dx - dy)),
  ];
  return geoItem(
    'meas-temperature-compare',
    tier,
    ref('tempDropSamePlace', { place, a, b, c, d }),
    steps,
    s,
    'degC',
    [dx, dy],
  );
};

export const measTemperatureCompareForms: GeoGenerator = (rng, tier) => {
  if (pickForm(rng, tier, HALF) === 'legacy') return measTemperatureCompare(rng, tier);
  return temperatureCompareSamePlace(rng, tier);
};
