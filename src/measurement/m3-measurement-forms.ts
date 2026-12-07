// Second situations for the M3 measurement skills (question-variety M3), dialog only:
// the workshop keeps drawing the legacy items (its digests are pinned). The
// numbers, steps and answers are the legacy item's where only the story
// changes (a flower bed for the fence, paper sheets for area-equal, a coloured
// paper sheet for the rectangle area). The perimeter forms live in m3-perimeter-forms.ts
// (they draw their own numbers: a frame is tens of centimetres, a card's
// sides are 5–20 cm) and the temperature form in m3-temperature-forms.ts
// (this file would pass 200 lines with them).
import type { GeoGenerator, GeoItem } from '../geometry/geo-scene-types';
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { ref } from '../reasoning/reasoning-distractors';
import { measAreaEqual } from './area-count-generators';
import { measAreaRect } from './area-square-generators';
import { measWpFence } from './perimeter-generators';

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

/** The fence as edging a flower bed (the gate becomes a path). */
const FENCE_KEYS: Readonly<Record<string, string>> = {
  fence: 'fenceBed',
  fenceGate: 'fenceBedGate',
  fenceWall: 'fenceBedWall',
};

const FENCE_PROMPTS: Readonly<Record<string, string>> = {
  askPerimM: 'askPerimBed',
  askFence: 'askBedEdge',
};

export const measWpFenceForms: GeoGenerator = (rng, tier) => {
  const story = asStory(rng, tier);
  const item = measWpFence(rng, tier);
  return story ? remapPrompts(remap(item, FENCE_KEYS), FENCE_PROMPTS) : item;
};

/** Two paper sheets made of 1 cm² squares, instead of two abstract shapes. */
const AREA_KEYS: Readonly<Record<string, string>> = {
  areaBigger: 'areaPaperBigger',
  areaBiggerDiff: 'areaPaperBiggerDiff',
  areaEqual: 'areaPaperEqual',
};

/** The bigger/difference questions name the paper sheets, not abstract shapes. */
const AREA_PROMPTS: Readonly<Record<string, string>> = {
  askAreaMore: 'askPaperMore',
  askBigger: 'askPaperBigger',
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
  return story ? remapPrompts(remap(item, PAPER_KEYS), PAPER_PROMPTS) : item;
};
