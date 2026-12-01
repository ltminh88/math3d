// Estimate form (Math plan Phase 4): an everyday object (or a temperature
// situation) and three plausible-looking measures — the right one inside the
// object's realistic range, the other two ×10 / ÷10 away in absolute value.
// The scene is the empty instrument: a thermometer showing the answer would
// give it away, and a balance with weights would too.
import type { GeoItem, Unit } from '../geometry/geo-scene-types';
import { geoItem, qtyLabel, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { optionsFrom, ref } from '../reasoning/reasoning-distractors';
import {
  ESTIMATE_MASS,
  ESTIMATE_TEMP,
  ESTIMATE_VOLUME,
  type EstimateObject,
} from './mass-volume-everyday-objects';

const storyKey = (unit: Unit): string =>
  unit === 'kg'
    ? 'estimateKg'
    : unit === 'g'
      ? 'estimateG'
      : unit === 'l'
        ? 'estimateL'
        : unit === 'ml'
          ? 'estimateMl'
          : 'estimateTemp';

/** The two distractors for a correct measure (value, unit), ×10 / ÷10 away. */
const distractors = (v: number, unit: Unit): readonly (readonly [number, Unit])[] => {
  if (unit === 'kg')
    return [
      [v * 100, 'g'],
      [v * 10, 'kg'],
    ];
  if (unit === 'l')
    return [
      [v * 100, 'ml'],
      [v * 10, 'l'],
    ];
  return [
    [v / 10, unit],
    [v * 10, unit],
  ];
};

export const estimateForm = (rng: Rng, skillId: string, tier: SkillTier): GeoItem => {
  const temp = skillId === 'meas-temperature';
  const objects: readonly EstimateObject[] = temp
    ? ESTIMATE_TEMP
    : skillId.startsWith('meas-gram')
      ? ESTIMATE_MASS
      : ESTIMATE_VOLUME;
  const obj = pick(rng, objects);
  const v = obj.step * randInt(rng, obj.lo / obj.step, obj.hi / obj.step);
  const options = optionsFrom(
    rng,
    { value: v, unit: obj.unit },
    distractors(v, obj.unit).map(([value, unit]) => ({
      value: { value, unit },
      misconception: 'wrong-step' as const,
    })),
    (o) => qtyLabel(o.value, o.unit),
    3,
  );
  const story = temp
    ? ref('estimateTemp', { situation: obj.item })
    : ref(storyKey(obj.unit), { item: obj.item });
  const sceneData = temp
    ? // One empty tube (R254): the empty board reads as "no thermometer".
      // The scale runs 0–100 °C (R258) so a 100 °C boiling-water answer
      // fits it — only this estimate tube uses 100; reading tubes keep
      // the 50 °C default so 1 °C ticks stay readable (R262).
      scene(
        { kind: 'thermometers', minorStep: 1, max: 100, readings: [{ label: '', value: 0 }] },
        32,
      )
    : obj.unit === 'kg'
      ? // A platform scale (R254): a beam balance cannot weigh a 5 kg
        // watermelon. Gram estimates keep the plate balance.
        scene({ kind: 'balance', item: obj.item, count: 1, weights: [], platform: true }, 32)
      : obj.unit === 'g'
        ? scene({ kind: 'balance', item: obj.item, count: 1, weights: [] }, 32)
        : // A litre estimate gets an unlabelled litre-scale jug (R254): a
          // labelled 1 000 ml jug under a 5–10 l bucket is the wrong
          // instrument. Capacity stays ≤ 1 000 so the workshop number cap
          // (M7) still holds.
          scene(
            {
              kind: 'jug',
              capacity: obj.unit === 'l' ? 1000 : 100,
              marks: 10,
              level: 0,
              ...(obj.unit === 'l' ? { hideCapacity: true as const } : {}),
            },
            32,
          );
  return geoItem(
    skillId,
    tier,
    story,
    [{ kind: 'choice', prompt: ref('askEstimate'), options }],
    sceneData,
    obj.unit,
  );
};
