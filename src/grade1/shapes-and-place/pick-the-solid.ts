// "Khối nào là khối lập phương?": three big buttons, each one a drawn solid the child taps
// itself, and real things shaped like the solids. A cube is a cuboid too, so a cube never
// stands as a wrong cuboid; the wrong answers then are round. Asked for a cube, a cuboid may
// stand beside it. Naming a cuboid thing offers the cube as a wrong name, so the one familiar
// name is not always right; naming a cube thing never offers the cuboid.
import { pick, type Rng, shuffle } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { wordsParam } from '../grade1-block-words';
import { type Grade1Generator, type Grade1StepHints, NO_PROMPT } from '../grade1-item';
import { pickKey, solidThingKey } from './shape-names';
import {
  SOLID_OBJECTS,
  type SolidKind,
  type SolidObject,
  solidFormsOf,
  solidObjectsOf,
} from './solid-forms';

type Asked = 'cube' | 'box';
const ROUND: readonly SolidKind[] = ['ball', 'can', 'hat'];

/** The kinds that may stand beside the one asked for: never a cube beside a cuboid. */
const beside = (asked: Asked): readonly SolidKind[] =>
  asked === 'box' ? ROUND : ['box', ...ROUND];

const solidParam = (asked: Asked): string =>
  wordsParam(asked === 'cube' ? 'solidCube' : 'solidBox');

function drawnSolid(rng: Rng, kind: SolidKind): ChoiceOption {
  const form = pick(rng, solidFormsOf(kind));
  return { id: form.id, label: { key: pickKey(kind) }, correct: false, drawing: form.id };
}

function drawnThing(object: SolidObject): ChoiceOption {
  return {
    id: object.id,
    label: { key: solidThingKey(object.id) },
    correct: false,
    drawing: `object-${object.id}`,
  };
}

/** Three drawn solids, one of them the kind asked for. */
function solidOptions(rng: Rng, asked: Asked): ChoiceOption[] {
  const wrong = shuffle(rng, beside(asked)).slice(0, 2);
  const options = [asked, ...wrong].map((kind) => ({
    ...drawnSolid(rng, kind),
    correct: kind === asked,
  }));
  return shuffle(rng, options);
}

/** Three drawn real things, one of them shaped like the solid asked for. */
function thingOptions(rng: Rng, asked: Asked): ChoiceOption[] {
  const right = pick(rng, solidObjectsOf(asked));
  const wrongKinds = shuffle(rng, beside(asked)).slice(0, 2);
  const wrong = wrongKinds.map((kind) => pick(rng, solidObjectsOf(kind)));
  return shuffle(
    rng,
    [right, ...wrong].map((object) => ({ ...drawnThing(object), correct: object === right })),
  );
}

/** The three drawings belong to the question: the same words over other solids are another one. */
const drawnIn = (options: readonly ChoiceOption[]): string =>
  options
    .map((one) => one.drawing ?? '')
    .sort()
    .join('+');

const PLAN: Readonly<Record<Asked, string>> = { cube: 'planCubeDice', box: 'planBoxBrick' };
const THING_PLAN: Readonly<Record<Asked, string>> = { cube: 'planCubeThing', box: 'planBoxThing' };

function pickingSolid(rng: Rng, tier: SkillTier) {
  const asked = pick(rng, ['cube', 'box'] as const);
  const options = solidOptions(rng, asked);
  const hints: Grade1StepHints = [{ key: 'lookAtFaces' }, { key: PLAN[asked] }];
  return {
    skillId: 'g1-box-and-cube',
    tier,
    story: { key: 'whichSolid', params: { solid: solidParam(asked), drawn: drawnIn(options) } },
    steps: [{ kind: 'choice' as const, prompt: NO_PROMPT, options }],
    work: [],
    hints: [hints],
    asks: [`solid:${asked}`],
    numbers: `solid:${options.find((one) => one.correct)?.id}`,
  };
}

function pickingThing(rng: Rng, tier: SkillTier) {
  const asked = pick(rng, ['cube', 'box'] as const);
  const options = thingOptions(rng, asked);
  const hints: Grade1StepHints = [{ key: 'lookAtThingFaces' }, { key: THING_PLAN[asked] }];
  return {
    skillId: 'g1-box-and-cube',
    tier,
    story: {
      key: 'whichThingSolid',
      params: { solid: solidParam(asked), drawn: drawnIn(options) },
    },
    steps: [{ kind: 'choice' as const, prompt: NO_PROMPT, options }],
    work: [],
    hints: [hints],
    asks: [`thing:${asked}`],
    numbers: `solid:object-${options.find((one) => one.correct)?.id}`,
  };
}

/**
 * One real thing drawn large, and the child names the solid it is shaped like. The answers are
 * words, so the thing itself keeps the picture's room. A cuboid thing is offered the cube as a
 * wrong name beside one round solid; a cube thing is never offered the cuboid.
 */
function thingForm(rng: Rng, tier: SkillTier) {
  const object = pick(
    rng,
    SOLID_OBJECTS.filter((one) => one.solid === 'cube' || one.solid === 'box'),
  );
  const asked = object.solid as Asked;
  const hints: Grade1StepHints = [{ key: 'lookAtOneThingFaces' }, { key: 'planCompareEdges' }];
  return {
    skillId: 'g1-box-and-cube',
    tier,
    story: { key: 'thingSolidForm', params: { thing: wordsParam(solidThingKey(object.id)) } },
    steps: [
      {
        kind: 'choice' as const,
        prompt: NO_PROMPT,
        options: shuffle(
          rng,
          [
            asked,
            ...(asked === 'box' ? ['cube' as const] : []),
            ...shuffle(rng, ROUND).slice(0, asked === 'box' ? 1 : 2),
          ].map((kind) => ({
            id: kind,
            label: { key: pickKey(kind) },
            correct: kind === asked,
          })),
        ),
      },
    ],
    work: [],
    scene: { kind: 'g1-solid-object' as const, object: object.id },
    hints: [hints],
    asks: [`name:${asked}`],
    numbers: `solid:object-${object.id}`,
  };
}

export const pickTheSolid: Grade1Generator = (rng, tier) => {
  if (tier === 1) return rng() < 0.5 ? pickingSolid(rng, tier) : pickingThing(rng, tier);
  const roll = rng();
  if (roll < 0.4) return pickingSolid(rng, tier);
  return roll < 0.7 ? pickingThing(rng, tier) : thingForm(rng, tier);
};
