// "Bút chì dài mấy xăng-ti-mét?": one thing lying on a ruler, its left end at 0 and its right end
// on a whole-centimetre mark, typed with its unit. Later two things on two rulers: which of them
// has the length asked for, and how much longer one is than the other, a subtraction that never
// borrows.
import { pick, type Rng, randInt, shuffle } from '../../learning/seeded-rng';
import { wordsParam } from '../grade1-block-words';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import {
  LENGTH_THING_IDS,
  type LengthObject,
  type LengthThingId,
  lengthsOf,
} from './length-things';

const capital = (thing: LengthThingId): string => thing[0]?.toUpperCase() + thing.slice(1);

/** Every thing at every length it can be: 52 questions before colour. */
const SINGLES: readonly (readonly [LengthThingId, number])[] = LENGTH_THING_IDS.flatMap((thing) =>
  lengthsOf(thing).map((length) => [thing, length] as const),
);

const coloured = (
  rng: Rng,
  things: readonly (readonly [LengthThingId, number])[],
): readonly LengthObject[] =>
  things.map(([thing, length]) => ({ thing, length, colour: randInt(rng, 0, 3) }));

const base = (
  tier: Grade1Item['tier'],
  objects: readonly LengthObject[],
): Pick<Grade1Item, 'skillId' | 'tier' | 'work' | 'scene' | 'numbers'> => ({
  skillId: 'g1-measure-cm',
  tier,
  work: [],
  scene: { kind: 'g1-measure-cm', objects },
  numbers: `measure:${objects
    .map(({ length }) => length)
    .sort((a, b) => a - b)
    .join('-')}`,
});

const hints = (two: boolean, both = false): Grade1Item['hints'] => [
  [
    { key: two ? 'lenLookRulers' : 'lenLookRuler' },
    { key: both ? 'lenPlanReadBoth' : 'lenPlanReadRuler' },
  ],
];

function single(rng: Rng, tier: Grade1Item['tier']): Grade1Item {
  const [thing, length] = pick(rng, SINGLES);
  return {
    ...base(tier, coloured(rng, [[thing, length]])),
    story: { key: 'howLongCm', params: { thing: wordsParam(`len${capital(thing)}`) } },
    steps: [{ kind: 'number', prompt: NO_PROMPT, answer: length, unit: 'cm' }],
    hints: hints(false),
  };
}

/** Two different things of which the first is `gap` centimetres longer (or shorter, below zero). */
function twoOnRulers(
  rng: Rng,
  gap: number,
  fits: (first: number, second: number) => boolean,
): readonly (readonly [LengthThingId, number])[] {
  for (;;) {
    const [first, second] = shuffle(rng, LENGTH_THING_IDS) as [LengthThingId, LengthThingId];
    const lengths = lengthsOf(first).filter(
      (length) => lengthsOf(second).includes(length - gap) && fits(length, length - gap),
    );
    if (lengths.length === 0) continue;
    const length = pick(rng, lengths);
    return [
      [first, length],
      [second, length - gap],
    ];
  }
}

/** Which of two things has the length asked for; the other is a few centimetres off, to be read too. */
function whichThing(rng: Rng, tier: Grade1Item['tier']): Grade1Item {
  const two = twoOnRulers(rng, pick(rng, [-3, -2, -1, 1, 2, 3]), (asked) => asked >= 3);
  const asked = (two[0] as readonly [LengthThingId, number])[1];
  const objects = coloured(rng, shuffle(rng, two));
  return {
    ...base(tier, objects),
    story: { key: 'whichThingIsCm', params: { n: asked } },
    steps: [
      {
        kind: 'choice',
        prompt: NO_PROMPT,
        options: objects.map((object) => ({
          id: object.thing,
          label: { key: `pickLen${capital(object.thing)}` },
          correct: object.length === asked,
        })),
      },
    ],
    hints: hints(true),
  };
}

/** How much longer one thing can be. Eight and nine would always borrow between 2 and 15, and seven
 * and thirteen would always need the ribbon of 2 centimetres. */
const DIFFERENCES = [2, 3, 4, 5, 6, 10, 11, 12] as const;

/** How much longer one thing is than another, every difference as often as the next. */
function howMuchLonger(rng: Rng, tier: Grade1Item['tier']): Grade1Item {
  const two = twoOnRulers(rng, pick(rng, DIFFERENCES), (a, b) => a % 10 >= b % 10);
  const [[long, longer], [short, shorter]] = two as [
    readonly [LengthThingId, number],
    readonly [LengthThingId, number],
  ];
  return {
    ...base(tier, coloured(rng, shuffle(rng, two))),
    story: {
      key: 'howMuchLongerCm',
      params: {
        thing: wordsParam(`len${capital(long)}`),
        other: wordsParam(`thanLen${capital(short)}`),
      },
    },
    steps: [{ kind: 'number', prompt: NO_PROMPT, answer: longer - shorter, unit: 'cm' }],
    hints: hints(true, true),
  };
}

export const measureInCentimetres: Grade1Generator = (rng, tier) => {
  if (tier === 1) return single(rng, tier);
  const form = pick(rng, ['single', 'which', 'longer'] as const);
  if (form === 'which') return whichThing(rng, tier);
  if (form === 'longer') return howMuchLonger(rng, tier);
  return single(rng, tier);
};
