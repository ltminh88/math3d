// "Con mèo ở bên trái hay bên phải ghế đẩu?": where a thing stands, left and right as the
// child looking at the screen sees them, always against a mark with no front of its own: a
// stool, a table, a tree, a crate. In front and behind only where a child or a car faces one
// clear way, and in the middle only where three things stand in a row. Both ways are asked:
// where a named thing stands, and which thing stands at a named place.
import { pick, type Rng, shuffle } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { wordsParam } from '../grade1-block-words';
import { type Grade1Generator, type Grade1StepHints, NO_PROMPT } from '../grade1-item';
import { pickKey, pickPlaceKey, placeKey } from './shape-names';

export const WHERE_THINGS: readonly string[] = [
  'cat',
  'dog',
  'rabbit',
  'bird',
  'butterfly',
  'ball',
  'apple',
  'flower',
];
/** Marks with no front, so left and right of them are the child's left and right. */
export const LANDMARKS: readonly string[] = ['stool', 'table', 'tree', 'crate'];
/** The only marks that have a front: a child and a car, each facing one clear way. */
export const FACINGS: readonly string[] = ['person', 'car'];

type Layout = 'side' | 'above' | 'front' | 'between';
/** The places of each layout, in the order the scene's things stand in them. */
const PLACES: Readonly<Record<Layout, readonly string[]>> = {
  side: ['left', 'right', 'on'],
  above: ['on', 'under', 'left'],
  front: ['front', 'behind', 'above'],
  between: ['left', 'middle', 'right'],
};
/** The two places a question of each layout is about; the third thing is never asked. */
const ASKED_PLACES: Readonly<Record<Layout, readonly string[]>> = {
  side: ['left', 'right'],
  above: ['on', 'under'],
  front: ['front', 'behind'],
  between: ['middle'],
};
const STORY: Readonly<Record<Layout, string>> = {
  side: 'whereSide',
  above: 'whereAbove',
  front: 'whereFront',
  between: 'whichBetween',
};
const PLAN: Readonly<Record<Layout, string>> = {
  side: 'planYourLeft',
  above: 'planHigherLower',
  front: 'planFacingWay',
  between: 'planBetweenTwo',
};

interface Where {
  readonly layout: Layout;
  readonly mark: string;
  readonly things: readonly string[];
  readonly direction?: number;
}

function layOut(rng: Rng, tier: SkillTier): Where {
  const layouts: readonly Layout[] =
    tier === 1
      ? ['side', 'above']
      : tier === 2
        ? ['side', 'above', 'between']
        : ['side', 'above', 'between', 'front'];
  const layout = pick(rng, layouts);
  const things = shuffle(rng, WHERE_THINGS).slice(0, 3);
  if (layout === 'between') return { layout, mark: '', things };
  if (layout === 'front')
    return { layout, mark: pick(rng, FACINGS), things, direction: rng() < 0.5 ? 1 : -1 };
  // Under a crate no thing could be seen, so above is asked of a stool, a table or a tree.
  const marks = layout === 'above' ? LANDMARKS.filter((one) => one !== 'crate') : LANDMARKS;
  return { layout, mark: pick(rng, marks), things };
}

const placeOptions = (rng: Rng, places: readonly string[], right: string): ChoiceOption[] =>
  shuffle(
    rng,
    places.map((place) => ({
      id: place,
      label: { key: pickKey(place) },
      correct: place === right,
    })),
  );

const thingOptions = (rng: Rng, things: readonly string[], right: string): ChoiceOption[] =>
  shuffle(
    rng,
    things.map((thing) => ({
      id: thing,
      label: { key: pickPlaceKey(thing) },
      correct: thing === right,
    })),
  );

const params = (named: Record<string, string>): Record<string, string> => named;

export const whereIsIt: Grade1Generator = (rng, tier) => {
  const where = layOut(rng, tier);
  const places = PLACES[where.layout];
  const askedPlace = pick(rng, ASKED_PLACES[where.layout]);
  const askedThing = where.things[places.indexOf(askedPlace)] as string;
  const hints: Grade1StepHints = [
    { key: where.layout === 'between' ? 'lookAtRow' : 'lookAtMark' },
    { key: PLAN[where.layout] },
  ];
  const scene = {
    kind: 'g1-where' as const,
    layout: where.layout,
    mark: where.mark,
    a: where.things[0] as string,
    b: where.things[1] as string,
    c: where.things[2] as string,
    ...(where.direction ? { direction: where.direction } : {}),
    // Colour only: the same things in other colours are the same question.
    seed: Math.floor(rng() * 1_000_000),
  };
  const base = { skillId: 'g1-where-is-it', tier, work: [] as never[], scene, hints: [hints] };
  // In the middle is only ever asked the one way: which thing stands there.
  if (where.layout !== 'between' && rng() < 0.5) {
    return {
      ...base,
      story: {
        key: STORY[where.layout],
        params: params({
          thing: wordsParam(pickPlaceKey(askedThing)),
          mark: wordsParam(placeKey(where.mark)),
        }),
      },
      steps: [
        {
          kind: 'choice' as const,
          prompt: NO_PROMPT,
          options: placeOptions(rng, [...ASKED_PLACES[where.layout], 'middle'], askedPlace),
        },
      ],
      numbers: `where:${where.layout}:${askedThing}:${askedPlace}:${where.mark}`,
    };
  }
  if (where.layout === 'between') {
    return {
      ...base,
      story: {
        key: 'whichBetween',
        params: params({
          place: 'middle',
          left: wordsParam(placeKey(where.things[0] as string)),
          right: wordsParam(placeKey(where.things[2] as string)),
        }),
      },
      steps: [
        {
          kind: 'choice' as const,
          prompt: NO_PROMPT,
          options: thingOptions(rng, where.things, askedThing),
        },
      ],
      numbers: `where:between:${where.things.join(':')}`,
    };
  }
  return {
    ...base,
    story: {
      key: 'whichAtPlace',
      params: params({
        place: askedPlace,
        at: wordsParam(`at${askedPlace.replace(/^./, (c) => c.toUpperCase())}`),
        mark: wordsParam(placeKey(where.mark)),
      }),
    },
    steps: [
      {
        kind: 'choice' as const,
        prompt: NO_PROMPT,
        options: thingOptions(rng, where.things, askedThing),
      },
    ],
    numbers: `where:${where.layout}:${askedPlace}:${where.mark}:${where.things.join(':')}`,
  };
};
