// Second situations for the M3 measurement skills (question-variety M3), dialog only:
// the workshop keeps drawing the legacy items (its digests are pinned). The
// numbers, steps and answers are the legacy item's where only the story
// changes (a card for the polygon perimeter, a photo frame for the rectangle
// perimeter, a flower bed for the fence, paper sheets for area-equal, a tile
// for the rectangle area); temperature-compare gains a same-place form — two
// times of day, three days at noon, two days' noon → evening drops.
import type { GeoGenerator, GeoItem } from '../geometry/geo-scene-types';
import { geoItem, scene } from '../geometry/geometry-distractors';
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { measAreaEqual } from './area-count-generators';
import { measAreaRect } from './area-square-generators';
import { pickOptions } from './measurement-distractors';
import { PLACE_TEMP, PLACES } from './measurement-ranges';
import { measPerimeterPolygon, measPerimeterRect, measWpFence } from './perimeter-generators';
import { measTemperatureCompare } from './temperature-generators';

type StoryForm = 'legacy' | 'story';

const HALF = (minTier: SkillTier): readonly FormOption<StoryForm>[] => [
  { form: 'legacy', minTier: 1 },
  { form: 'story', minTier },
];

const asStory = (rng: Rng, tier: SkillTier) => pickForm(rng, tier, HALF(1)) === 'story';

/** Swap the story key, keeping the params (the new keys name the same values). */
const remap = (item: GeoItem, keys: Readonly<Record<string, string>>): GeoItem => {
  const key = keys[item.story.key];
  if (!key) return item;
  return { ...item, story: ref(key, { ...item.story.params }) };
};

/** The polygon perimeter as edging a card. */
const PERIM_KEYS: Readonly<Record<string, string>> = {
  perimSum: 'perimCard',
  perimMissing: 'perimCardMissing',
};

export const measPerimeterPolygonForms: GeoGenerator = (rng, tier) => {
  const story = asStory(rng, tier);
  const item = measPerimeterPolygon(rng, tier);
  return story ? remap(item, PERIM_KEYS) : item;
};

/** The rectangle perimeter as edging a photo frame. */
const RECT_KEYS: Readonly<Record<string, string>> = {
  rectPerim: 'rectFrame',
  rectPerimMixed: 'rectFrameMixed',
  rectPerimBack: 'rectFrameBack',
};

export const measPerimeterRectForms: GeoGenerator = (rng, tier) => {
  const story = asStory(rng, tier);
  const item = measPerimeterRect(rng, tier);
  return story ? remap(item, RECT_KEYS) : item;
};

/** The fence as edging a flower bed (the gate becomes a path). */
const FENCE_KEYS: Readonly<Record<string, string>> = {
  fence: 'fenceBed',
  fenceGate: 'fenceBedGate',
  fenceWall: 'fenceBedWall',
};

export const measWpFenceForms: GeoGenerator = (rng, tier) => {
  const story = asStory(rng, tier);
  const item = measWpFence(rng, tier);
  return story ? remap(item, FENCE_KEYS) : item;
};

/** Two paper sheets made of 1 cm² squares, instead of two abstract shapes. */
const AREA_KEYS: Readonly<Record<string, string>> = {
  areaBigger: 'areaPaperBigger',
  areaBiggerDiff: 'areaPaperBiggerDiff',
  areaEqual: 'areaPaperEqual',
};

export const measAreaEqualForms: GeoGenerator = (rng, tier) => {
  const story = asStory(rng, tier);
  const item = measAreaEqual(rng, tier);
  return story ? remap(item, AREA_KEYS) : item;
};

/** A rectangular tile, instead of a bare rectangle. The same (a, b) pairs under
 * a new story key add 36 distinct items at tiers 1–2 (36 + 36 ≥ 60). */
const TILE_KEYS: Readonly<Record<string, string>> = {
  rectArea: 'rectAreaTile',
  rectCut: 'rectTileCut',
};

export const measAreaRectForms: GeoGenerator = (rng, tier) => {
  const story = asStory(rng, tier);
  const item = measAreaRect(rng, tier);
  return story ? remap(item, TILE_KEYS) : item;
};

/** Temperature compare in ONE place: two times of day (tier 1), three days at
 * noon (tier 2 — any day can be the hottest), two days' noon → evening drops
 * (tier 3). Drops are 3–12 °C and every reading sits inside the place's own
 * range, as in the legacy two-place form. */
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
      [numberStep(ref('askTempDiff'), evening - morning)],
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
      { kind: 'choice', prompt: ref('askHottest'), options },
      numberStep(ref('askTempDiff'), Math.max(...values) - Math.min(...values)),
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
    { kind: 'choice', prompt: ref('askBiggerDrop'), options },
    numberStep(ref('askDropDiff'), Math.abs(dx - dy)),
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
  if (pickForm(rng, tier, HALF(1)) === 'legacy') return measTemperatureCompare(rng, tier);
  return temperatureCompareSamePlace(rng, tier);
};
