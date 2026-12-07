// Second situations for the M3 geometry skills (question-variety M3), dialog only:
// the valley keeps drawing the legacy items (its digests are pinned). The
// numbers, steps and answers are the legacy item's where only the story
// changes (circle parts, right angle, collinear); count-right-angles gains a
// verdict form ("a child says this shape has N right angles, true or false?",
// balanced ~50% true) and shape-count gains a reverse form ("how many more
// shapes to reach N?").
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type FormOption, pickForm } from '../practice/item-form-picker';
import { numberStep, pickName, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { COUNT_KINDS, geoCountRightAngles, geoRightAngle } from './angle-generators';
import { geoCircleParts } from './circle-generators';
import { geoCollinear } from './collinear-point-generators';
import type { GeoGenerator, GeoItem } from './geo-scene-types';
import { geoItem, qtyChoiceStep, scene } from './geometry-distractors';
import { ROTATION_RANGE } from './geometry-ranges';
import { makeShape, SHAPE_FACTS } from './polygon-templates';
import { fanFigure, geoShapeCount, rectFigure, SIZE } from './shape-generators';

type StoryForm = 'legacy' | 'story';

const HALF = (minTier: SkillTier): readonly FormOption<StoryForm>[] => [
  { form: 'legacy', minTier: 1 },
  { form: 'story', minTier },
];

const asStory = (rng: Rng, tier: SkillTier, minTier: SkillTier = 1) =>
  pickForm(rng, tier, HALF(minTier)) === 'story';

const turned = (rng: Rng) => randInt(rng, ROTATION_RANGE[0], ROTATION_RANGE[1]);

/** Circle parts on a real round object: a clock face or a wheel (1/3 each). */
type CircleForm = 'legacy' | 'clock' | 'wheel';
const CIRCLE_FORMS: readonly FormOption<CircleForm>[] = [
  { form: 'legacy', minTier: 1 },
  { form: 'clock', minTier: 1 },
  { form: 'wheel', minTier: 1 },
];
const CIRCLE_KEYS: Readonly<Record<Exclude<CircleForm, 'legacy'>, string>> = {
  clock: 'circleClock',
  wheel: 'circleWheel',
};

export const geoCirclePartsForms: GeoGenerator = (rng, tier) => {
  const form = pickForm(rng, tier, CIRCLE_FORMS);
  const item = geoCircleParts(rng, tier);
  if (form === 'legacy') return item;
  return { ...item, story: ref(CIRCLE_KEYS[form]) };
};

/** Right angles on real objects: a board corner, a notebook corner, clock hands. */
const RIGHT_KEYS: Readonly<Record<string, string>> = {
  rightAngle: 'rightAngleObjects',
};

export const geoRightAngleForms: GeoGenerator = (rng, tier) => {
  const story = asStory(rng, tier);
  const item = geoRightAngle(rng, tier);
  const key = RIGHT_KEYS[item.story.key];
  if (!story || !key) return item;
  return { ...item, story: ref(key) };
};

/** A wrong claim is one off the true count, never below 0 and never above the
 * shape's corner count (a rectangle claimed to have 5 right angles would be
 * obviously false — it only has 4 corners). */
const wrongClaim = (rng: Rng, k: number, corners: number): number => {
  if (k === 0) return 1;
  if (k >= corners) return k - 1;
  return rng() < 0.5 ? k - 1 : k + 1;
};

const countRightClaimForm = (rng: Rng, tier: SkillTier): GeoItem => {
  const kind = pick(rng, COUNT_KINDS);
  const k = SHAPE_FACTS[kind].rightAngles;
  const vertices = makeShape(rng, kind);
  const rotationDeg = tier === 1 ? 0 : tier === 2 ? turned(rng) : pick(rng, [0, turned(rng)]);
  const truth = rng() < 0.5;
  const n = truth ? k : wrongClaim(rng, k, vertices.length);
  const name = pickName(rng);
  const step: ReasoningStep = {
    kind: 'verdict',
    prompt: ref('isItTrue'),
    statement: ref('stmtRightCount', { name, n }),
    answer: truth,
    ...(truth ? {} : { fix: { prompt: ref('askRightCount'), answer: k } }),
  };
  const s = scene({
    kind: 'shapes',
    shapes: [{ label: 'A', vertices, rotationDeg }],
  });
  return geoItem(
    'geo-count-right-angles',
    tier,
    ref('countRightClaim', { name }),
    [step],
    s,
    null,
    [k],
  );
};

export const geoCountRightAnglesForms: GeoGenerator = (rng, tier) => {
  if (pickForm(rng, tier, HALF(1)) === 'legacy') return geoCountRightAngles(rng, tier);
  return countRightClaimForm(rng, tier);
};

/** "How many more shapes to reach the target?" — the child counts the figure
 * first (that count is the work), then subtracts from the target. The target
 * is 2–4 above the count, so the answer is always 2, 3 or 4. */
const shapeCountMoreForm = (rng: Rng, tier: SkillTier): GeoItem => {
  const ask = rng() < 0.5 ? 'rectangle' : 'triangle';
  const size = SIZE[tier];
  const segments = ask === 'rectangle' ? rectFigure(rng, ...size.rect) : fanFigure(rng, size.cuts);
  const count = ask === 'rectangle' ? size.answer[0] : size.answer[1];
  const delta = randInt(rng, 2, 4);
  const target = count + delta;
  const name = pickName(rng);
  // The target lives in the story only (R351 nit 1): the question asks how
  // many more shapes are needed, it does not repeat the target number.
  const prompt = ref(ask === 'rectangle' ? 'askMoreRect' : 'askMoreTri');
  const step =
    tier === 1
      ? qtyChoiceStep(rng, prompt, delta, null, [{ value: 1, misconception: 'missed-count' }])
      : numberStep(prompt, delta);
  return geoItem(
    'geo-shape-count',
    tier,
    ref(ask === 'rectangle' ? 'countMoreRect' : 'countMoreTri', { name, target }),
    [step],
    scene({ kind: 'figure', ask, segments }),
    null,
    [count],
  );
};

export const geoShapeCountForms: GeoGenerator = (rng, tier) => {
  if (pickForm(rng, tier, HALF(1)) === 'legacy') return geoShapeCount(rng, tier);
  return shapeCountMoreForm(rng, tier);
};

/** Collinear points as posts stuck in the grass: the story and the question
 * name the posts, the points and the answer stay the legacy item's. */
const COL_GRASS_STORY: Readonly<Record<string, string>> = {
  colPickLook: 'colGrassPick',
  colCheckLook: 'colGrassCheck',
  colCountLook: 'colGrassCount',
};

const remapCollinearStep = (step: ReasoningStep): ReasoningStep => {
  if (step.kind === 'choice' && step.prompt.key === 'askColPick')
    return { ...step, prompt: ref('askColGrassPick') };
  if (step.kind === 'verdict' && step.statement.key === 'stmtCol')
    return { ...step, statement: ref('stmtColGrass', { ...step.statement.params }) };
  // The tier-3 count step is a choice step, not a number step.
  if (step.prompt.key === 'askColCount') return { ...step, prompt: ref('askColGrassCount') };
  return step;
};

export const geoCollinearForms: GeoGenerator = (rng, tier) => {
  const grass = asStory(rng, tier);
  const item = geoCollinear(rng, tier);
  const key = COL_GRASS_STORY[item.story.key];
  if (!grass || !key) return item;
  return { ...item, story: ref(key), steps: item.steps.map(remapCollinearStep) };
};
