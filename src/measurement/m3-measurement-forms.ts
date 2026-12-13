// Second situations for the M3 measurement skills (question-variety M3), dialog only:
// the workshop keeps drawing the legacy items (its digests are pinned). The
// numbers, steps and answers are the legacy item's where only the story
// changes (paper sheets for area-equal, a coloured paper sheet for the
// rectangle area) — except the flower bed, which draws its own numbers: a bed
// is 3–6 m, not the garden's 4–20 m (R350 B1). The perimeter forms live in
// m3-perimeter-forms.ts (they draw their own numbers: a frame is tens of
// centimetres, a card's sides are 5–20 cm) and the temperature form in
// m3-temperature-forms.ts (this file would pass 200 lines with them).
import type { GeoGenerator, GeoItem } from '../geometry/geo-scene-types';
import { geoItem, qtyChoiceStep } from '../geometry/geometry-distractors';
import { type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { numberStep, pickName, ref } from '../reasoning/reasoning-distractors';
import { measAreaEqual } from './area-count-generators';
import { measAreaRect } from './area-square-generators';
import { measWpFence, rectScene } from './perimeter-generators';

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

/** Swap a step's question so it names the new story's object, not the legacy
 * one (the bed has edging, not a fence; the paper sheet is not a cardboard sheet). */
const remapPrompts = (item: GeoItem, prompts: Readonly<Record<string, string>>): GeoItem => ({
  ...item,
  steps: item.steps.map((s) =>
    prompts[s.prompt.key] ? { ...s, prompt: ref(prompts[s.prompt.key] as string) } : s,
  ),
});

/** The fence as edging a flower bed (the gate becomes a path). A bed is
 * 3–6 m long and 2 m or wider — the garden's 4–20 m range would make a
 * 15 × 14 m "bed" (R350 B1) — and the path is 1 m wide (a 3 m path across a
 * 4 × 3 m bed is a road, not a path). The steps, distractors, scene and work
 * mirror the legacy fence exactly, so the fence oracles still hold. */
const BED_MIN = 3;
const BED_MAX = 6;
const BED_PATH = 1;

const measWpFenceBedForm = (rng: Rng, tier: SkillTier): GeoItem => {
  const a = randInt(rng, BED_MIN, BED_MAX);
  const b = randInt(rng, 2, a - 1);
  const p = 2 * (a + b);
  if (tier === 1)
    return geoItem(
      'meas-wp-fence',
      tier,
      ref('fenceBed', { a, b }),
      [numberStep(ref('askBedEdge'), p)],
      rectScene(a, b, 'm'),
      'm',
      [a + b, p],
    );
  if (tier === 2) {
    const g = BED_PATH;
    const steps = [
      numberStep(ref('askPerimBed'), p),
      qtyChoiceStep(rng, ref('askBedEdge'), p - g, 'm', [
        { value: p, misconception: 'one-step-only' },
        { value: p + g, misconception: 'wrong-step' },
      ]),
    ];
    const s = rectScene(a, b, 'm', { gate: g });
    return geoItem('meas-wp-fence', tier, ref('fenceBedGate', { a, b, g }), steps, s, 'm', [
      p,
      p - g,
    ]);
  }
  // Tier 3: one long side is a wall, so only three sides get edging.
  const fence = a + 2 * b;
  const step = qtyChoiceStep(rng, ref('askBedEdge'), fence, 'm', [
    { value: p, misconception: 'all-sides' },
    { value: a + b, misconception: 'half-perimeter' },
    { value: 2 * a + b, misconception: 'wrong-step' },
  ]);
  const s = rectScene(a, b, 'm', { wall: true });
  return geoItem('meas-wp-fence', tier, ref('fenceBedWall', { a, b }), [step], s, 'm', [fence]);
};

export const measWpFenceForms: GeoGenerator = (rng, tier) => {
  const story = asStory(rng, tier);
  if (!story) return measWpFence(rng, tier);
  return measWpFenceBedForm(rng, tier);
};

/** Two paper sheets made of 1 cm² squares, instead of two abstract shapes. */
const AREA_KEYS: Readonly<Record<string, string>> = {
  areaBigger: 'areaPaperBigger',
  areaBiggerDiff: 'areaPaperBiggerDiff',
  areaEqual: 'areaPaperEqual',
};

/** The bigger/difference questions name the paper sheets, not abstract shapes.
 * The tier-3 count step names the sheet too (askArea itself stays shared
 * with meas-area-count). */
const AREA_PROMPTS: Readonly<Record<string, string>> = {
  askAreaMore: 'askPaperMore',
  askBigger: 'askPaperBigger',
  askAreaEach: 'askPaperAreaEqual',
};

export const measAreaEqualForms: GeoGenerator = (rng, tier) => {
  const story = asStory(rng, tier);
  const item = measAreaEqual(rng, tier);
  return story ? remapPrompts(remap(item, AREA_KEYS), AREA_PROMPTS) : item;
};

/** A coloured paper sheet, instead of a bare rectangle. The same (a, b) pairs
 * under a new story key add 36 distinct items at tiers 1–2 (36 + 36 ≥ 60). */
const PAPER_KEYS: Readonly<Record<string, string>> = {
  rectArea: 'rectAreaPaper',
  rectCut: 'rectPaperCut',
};

const PAPER_PROMPTS: Readonly<Record<string, string>> = {
  askRectArea: 'askPaperArea',
};

export const measAreaRectForms: GeoGenerator = (rng, tier) => {
  const story = asStory(rng, tier);
  const item = measAreaRect(rng, tier);
  if (!story) return item;
  const mapped = remapPrompts(remap(item, PAPER_KEYS), PAPER_PROMPTS);
  // The cut form names the child doing the cutting (the legacy "Bạn cắt đi…"
  // has no name, unlike the other M3 stories).
  if (mapped.story.key !== 'rectPaperCut') return mapped;
  return {
    ...mapped,
    story: ref('rectPaperCut', { ...mapped.story.params, name: pickName(rng) }),
  };
};
