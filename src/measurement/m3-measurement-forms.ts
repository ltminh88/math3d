// Second situations for the M3 measurement skills (question-variety M3), dialog only:
// the workshop keeps drawing the legacy items (its digests are pinned). The
// numbers, steps and answers are the legacy item's where only the story
// changes (a card for the polygon perimeter, a photo frame for the rectangle
// perimeter, a flower bed for the fence, paper sheets for area-equal, a tile
// for the rectangle area). Temperature-compare's same-place form lives in
// m3-temperature-forms.ts (this file would pass 200 lines with it).
import type { GeoGenerator, GeoItem } from '../geometry/geo-scene-types';
import { type Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { ref } from '../reasoning/reasoning-distractors';
import { measAreaEqual } from './area-count-generators';
import { measAreaRect } from './area-square-generators';
import { measPerimeterPolygon, measPerimeterRect, measWpFence } from './perimeter-generators';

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
