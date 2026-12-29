// "Con mèo ở bên trái hay bên phải cái ghế?": where a thing stands, left and right as the
// child looking at the screen sees them. Every scene is drawn from a table of where each thing
// could really stand, the third thing that is never asked included: no dog on a tree, no apple
// under a bed, nothing floating over a lorry. In front and behind only where a child or a lorry
// faces one clear way, and then only the two things asked about stand there. Both ways are
// asked: where a named thing stands (two buttons, in the sentence's order), and which thing
// stands at a named place.
import { pick, type Rng, shuffle } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { wordsParam } from '../grade1-block-words';
import { type Grade1Generator, type Grade1StepHints, NO_PROMPT } from '../grade1-item';
import { pickKey, pickPlaceKey, placeKey } from './shape-names';
import { BY_LORRY, FACINGS, LANDMARKS, ON, UNDER, WHERE_THINGS } from './where-table';

export { FACINGS, LANDMARKS, WHERE_THINGS } from './where-table';

type Layout = 'side' | 'above' | 'front' | 'between';
/** The places of each layout, in the order the scene's things stand in them. */
const PLACES: Readonly<Record<Layout, readonly string[]>> = {
  side: ['left', 'right', 'on'],
  above: ['on', 'under', 'left'],
  front: ['front', 'behind'],
  between: ['left', 'middle', 'right'],
};
/** The two places a question of each layout is about, in the sentence's order. */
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
const LOOK: Readonly<Record<Layout, string>> = {
  side: 'lookSide',
  above: 'lookAbove',
  front: 'lookFront',
  between: 'lookAtRow',
};

interface Where {
  readonly layout: Layout;
  readonly mark: string;
  readonly things: readonly string[];
  readonly direction?: number;
}

const thingsOn = (mark: string): readonly string[] =>
  WHERE_THINGS.filter((thing) => ON[thing]?.includes(mark));
const thingsUnder = (mark: string): readonly string[] =>
  WHERE_THINGS.filter((thing) => UNDER[thing]?.includes(mark));
const others = (taken: readonly string[]): readonly string[] =>
  WHERE_THINGS.filter((thing) => !taken.includes(thing));

function layOut(rng: Rng, tier: SkillTier): Where {
  const layouts: readonly Layout[] =
    tier === 1
      ? ['side', 'above']
      : tier === 2
        ? ['side', 'above', 'between']
        : ['side', 'above', 'between', 'front'];
  const layout = pick(rng, layouts);
  if (layout === 'between')
    return { layout, mark: '', things: shuffle(rng, WHERE_THINGS).slice(0, 3) };
  if (layout === 'front') {
    const mark = pick(rng, FACINGS);
    const pool = mark === 'lorry' ? BY_LORRY : WHERE_THINGS;
    return {
      layout,
      mark,
      things: shuffle(rng, pool).slice(0, 2),
      direction: rng() < 0.5 ? 1 : -1,
    };
  }
  if (layout === 'side') {
    const mark = pick(rng, LANDMARKS);
    // The thing on the mark is never asked, but it still has to be able to stand there: in a
    // tree only a bird, so beside a tree the bird is kept for the branches.
    const on = pick(rng, thingsOn(mark));
    const [left, right] = shuffle(rng, others([on]));
    return { layout, mark, things: [left as string, right as string, on] };
  }
  // On and under are asked only of a table, a stool or a bed, each with room underneath.
  const mark = pick(rng, ['table', 'stool', 'bed'] as const);
  const on = pick(rng, thingsOn(mark));
  const under = pick(
    rng,
    thingsUnder(mark).filter((thing) => thing !== on),
  );
  const [beside] = shuffle(rng, others([on, under]));
  return { layout, mark, things: [on, under, beside as string] };
}

/** Two buttons in the sentence's fixed order: left then right, on then under, front then behind. */
const placeOptions = (places: readonly string[], right: string): ChoiceOption[] =>
  places.map((place) => ({ id: place, label: { key: pickKey(place) }, correct: place === right }));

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

const planOf = (where: Where): string => {
  if (where.layout === 'side') return 'planSide';
  if (where.layout === 'above') return 'planAbove';
  if (where.layout === 'between') return 'planBetween';
  return where.mark === 'lorry' ? 'planFrontLorry' : 'planFrontPerson';
};

export const whereIsIt: Grade1Generator = (rng, tier) => {
  const where = layOut(rng, tier);
  const places = PLACES[where.layout];
  const askedPlace = pick(rng, ASKED_PLACES[where.layout]);
  const askedThing = where.things[places.indexOf(askedPlace)] as string;
  const markParam = wordsParam(placeKey(where.mark));
  const hints: Grade1StepHints = [
    where.layout === 'between'
      ? { key: LOOK[where.layout] }
      : { key: LOOK[where.layout], params: { mark: markParam } },
    { key: planOf(where) },
  ];
  const scene = {
    kind: 'g1-where' as const,
    layout: where.layout,
    mark: where.mark,
    a: where.things[0] as string,
    b: where.things[1] as string,
    c: where.things[2] ?? '',
    ...(where.direction ? { direction: where.direction } : {}),
    // Colour only: the same things in other colours are the same question.
    seed: Math.floor(rng() * 1_000_000),
  };
  const base = { skillId: 'g1-where-is-it', tier, work: [] as never[], scene, hints: [hints] };
  // In the middle is only ever asked the one way, and names nothing in its buttons.
  if (where.layout === 'between') {
    return {
      ...base,
      story: { key: 'whichBetween' },
      steps: [
        {
          kind: 'choice' as const,
          prompt: NO_PROMPT,
          options: thingOptions(rng, where.things, askedThing),
        },
      ],
      asks: ['between'],
      numbers: `where:between:${where.things.join(':')}`,
    };
  }
  if (rng() < 0.5) {
    return {
      ...base,
      story: {
        key: STORY[where.layout],
        params: params({ thing: wordsParam(placeKey(askedThing)), mark: markParam }),
      },
      steps: [
        {
          kind: 'choice' as const,
          prompt: NO_PROMPT,
          options: placeOptions(ASKED_PLACES[where.layout], askedPlace),
        },
      ],
      asks: [`where:${where.layout}`],
      numbers: `where:${where.layout}:${askedThing}:${askedPlace}:${where.mark}`,
    };
  }
  return {
    ...base,
    story: {
      key: 'whichAtPlace',
      params: params({
        place: askedPlace,
        at: wordsParam(`at${askedPlace.replace(/^./, (c) => c.toUpperCase())}`),
        mark: markParam,
      }),
    },
    steps: [
      {
        kind: 'choice' as const,
        prompt: NO_PROMPT,
        options: thingOptions(rng, where.things, askedThing),
      },
    ],
    asks: [`which:${where.layout}`],
    numbers: `where:${where.layout}:${askedPlace}:${where.mark}:${where.things.join(':')}`,
  };
};
