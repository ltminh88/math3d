// "Hình nào là hình tam giác?": three big buttons, each one a drawn shape the child taps itself.
// Above the first tier the same shapes are named from one drawing, and found on real things.
import { pick, type Rng, shuffle } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { wordsParam } from '../grade1-block-words';
import { type Grade1Generator, type Grade1StepHints, NO_PROMPT } from '../grade1-item';
import {
  drawingOf,
  FLAT_SHAPE_KINDS,
  type FlatShapeForm,
  type FlatShapeKind,
  formsOf,
  SHAPE_COLOURS,
  SHAPE_OBJECTS,
} from './flat-shape-forms';
import { objectKey, pickKey, shapeParam } from './shape-names';

/** The kinds that may stand beside the one asked for: never a square beside a rectangle. */
const beside = (asked: FlatShapeKind): readonly FlatShapeKind[] =>
  FLAT_SHAPE_KINDS.filter(
    (kind) => kind !== asked && !(asked === 'rectangle' && kind === 'square'),
  );

/** Three different colours, so no button stands out by its colour alone. */
function colours(rng: Rng): readonly number[] {
  return shuffle(
    rng,
    SHAPE_COLOURS.map((_colour, i) => i),
  ).slice(0, 3);
}

function drawnOptions(
  rng: Rng,
  asked: FlatShapeKind,
  form: FlatShapeForm,
): (ChoiceOption & { drawing: string })[] {
  const wrong = shuffle(rng, beside(asked)).slice(0, 2);
  const kinds = [asked, ...wrong];
  const drawn = colours(rng).map((colour, i) => {
    const kind = kinds[i] as FlatShapeKind;
    const own = kind === asked ? form : pick(rng, formsOf(kind));
    return {
      id: kind,
      label: { key: pickKey(kind) },
      correct: kind === asked,
      drawing: drawingOf(own, colour),
    };
  });
  return shuffle(rng, drawn);
}

function namedOptions(rng: Rng, asked: FlatShapeKind): ChoiceOption[] {
  // A square is a rectangle too: neither may stand as a wrong name for the other.
  const wrong = shuffle(
    rng,
    beside(asked).filter((kind) => !(asked === 'square' && kind === 'rectangle')),
  ).slice(0, 2);
  return shuffle(
    rng,
    [asked, ...wrong].map((kind) => ({
      id: kind,
      label: { key: pickKey(kind) },
      correct: kind === asked,
    })),
  );
}

const PLAN: Readonly<Record<FlatShapeKind, string>> = {
  triangle: 'planTriangle',
  square: 'planSquare',
  rectangle: 'planRectangle',
  circle: 'planCircle',
};

function picking(rng: Rng, tier: SkillTier) {
  const asked = pick(rng, FLAT_SHAPE_KINDS);
  const form = pick(rng, formsOf(asked));
  const hints: Grade1StepHints = [{ key: 'lookAtSides' }, { key: PLAN[asked] }];
  const options = drawnOptions(rng, asked, form);
  // The three shapes belong to the question: the same sentence over other shapes is another one.
  const drawn = options
    .map((one) => one.drawing.split(':')[0])
    .sort()
    .join('+');
  return {
    skillId: 'g1-flat-shapes',
    tier,
    story: { key: 'whichShape', params: { shape: shapeParam(asked), drawn } },
    steps: [{ kind: 'choice' as const, prompt: NO_PROMPT, options }],
    work: [],
    hints: [hints],
    asks: [asked, 'pick'],
    numbers: `shape:${form.id}`,
  };
}

function naming(rng: Rng, tier: SkillTier) {
  const asked = pick(rng, FLAT_SHAPE_KINDS);
  const form = pick(rng, formsOf(asked));
  const colour = pick(
    rng,
    SHAPE_COLOURS.map((_c, i) => i),
  );
  const hints: Grade1StepHints = [{ key: 'lookAtThisShape' }, { key: 'planCountSides' }];
  return {
    skillId: 'g1-flat-shapes',
    tier,
    story: { key: 'whatShape' },
    steps: [{ kind: 'choice' as const, prompt: NO_PROMPT, options: namedOptions(rng, asked) }],
    work: [],
    scene: { kind: 'g1-one-flat-shape' as const, form: form.id, colour },
    hints: [hints],
    asks: [asked, 'name'],
    numbers: `shape:${form.id}`,
  };
}

function thingShape(rng: Rng, tier: SkillTier) {
  const thing = pick(rng, SHAPE_OBJECTS);
  const hints: Grade1StepHints = [{ key: 'lookAtOutline' }, { key: 'planOutlineSides' }];
  return {
    skillId: 'g1-flat-shapes',
    tier,
    story: { key: 'objectShape', params: { object: wordsParam(objectKey(thing.id)) } },
    steps: [
      { kind: 'choice' as const, prompt: NO_PROMPT, options: namedOptions(rng, thing.shape) },
    ],
    work: [],
    scene: { kind: 'g1-shape-object' as const, object: thing.id },
    hints: [hints],
    asks: [thing.shape, 'thing'],
    numbers: `shape:object-${thing.id}`,
  };
}

export const pickTheShape: Grade1Generator = (rng, tier) => {
  if (tier === 1) return picking(rng, tier);
  const roll = rng();
  if (roll < (tier === 2 ? 0.5 : 1 / 3)) return picking(rng, tier);
  return roll < (tier === 2 ? 0.75 : 2 / 3) ? naming(rng, tier) : thingShape(rng, tier);
};
