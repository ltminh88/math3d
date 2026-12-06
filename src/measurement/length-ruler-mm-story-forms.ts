// Second situation for the ruler and cm ↔ mm skills (question-variety M4),
// dialog only: the workshop keeps drawing the legacy items (its digests are
// pinned). The numbers, objects, steps and answers are the legacy item's; only
// the story changes — a named child measures their own thing (ruler), or two
// children each measure one thing (mm-convert, T2+).
import type { GeoGenerator } from '../geometry/geo-scene-types';
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { pickName, pickNames, ref } from '../reasoning/reasoning-distractors';
import { measMmConvert, measRulerRead } from './length-and-unit-generators';

type StoryForm = 'legacy' | 'story';

const HALF = (minTier: SkillTier): readonly FormOption<StoryForm>[] => [
  { form: 'legacy', minTier: 1 },
  { form: 'story', minTier },
];

const RULER_KEYS: Readonly<Record<string, string>> = {
  rulerCm: 'rulerOwnCm',
  rulerMm: 'rulerOwnMm',
  rulerShift: 'rulerOwnShift',
  rulerChooseDrawing: 'rulerOwnChoose',
};

const MM_KEYS: Readonly<Record<string, string>> = {
  compareCmMm: 'compareCmMmKids',
  diffCmMm: 'diffCmMmKids',
};

const asStory = (rng: Rng, tier: SkillTier, table: readonly FormOption<StoryForm>[]) =>
  pickForm(rng, tier, table) === 'story';

export const measRulerReadForms: GeoGenerator = (rng, tier) => {
  const story = asStory(rng, tier, HALF(1));
  const item = measRulerRead(rng, tier);
  const key = RULER_KEYS[item.story.key];
  if (!story || !key) return item;
  return { ...item, story: ref(key, { ...item.story.params, who: pickName(rng) }) };
};

export const measMmConvertForms: GeoGenerator = (rng, tier) => {
  // Tier 1 already has two situations (cm → mm and mm → cm): no extra draw.
  if (tier === 1) return measMmConvert(rng, tier);
  const story = asStory(rng, tier, HALF(2));
  const item = measMmConvert(rng, tier);
  const key = MM_KEYS[item.story.key];
  if (!story || !key) return item;
  const [p, q] = pickNames(rng);
  return { ...item, story: ref(key, { ...item.story.params, p, q }) };
};
