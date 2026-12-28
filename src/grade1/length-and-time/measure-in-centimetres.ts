// "Bút chì dài mấy xăng-ti-mét?": one thing lying on a ruler, its left end at 0 and its right end
// on a whole-centimetre mark, typed with its unit. Later two things on two rulers: which of them
// is 8 centimetres, and how much longer the pencil is than the rubber, a subtraction that never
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

/** Every thing at every length it can be: 49 questions before colour. */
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

function whichEight(rng: Rng, tier: Grade1Item['tier']): Grade1Item {
  const canBeEight = LENGTH_THING_IDS.filter((thing) => lengthsOf(thing).includes(8));
  const target = pick(rng, canBeEight);
  const other = pick(
    rng,
    LENGTH_THING_IDS.filter((thing) => thing !== target),
  );
  const otherLength = pick(
    rng,
    lengthsOf(other).filter((length) => length !== 8),
  );
  const objects = coloured(
    rng,
    shuffle(rng, [
      [target, 8],
      [other, otherLength],
    ] as const),
  );
  return {
    ...base(tier, objects),
    story: { key: 'whichEightCm' },
    steps: [
      {
        kind: 'choice',
        prompt: NO_PROMPT,
        options: objects.map((object) => ({
          id: object.thing,
          label: { key: `pickLen${capital(object.thing)}` },
          correct: object.length === 8,
        })),
      },
    ],
    hints: hints(true),
  };
}

/** Pencil and rubber lengths whose difference needs no borrowing, at least two centimetres. */
const PENCIL_AND_ERASER: readonly (readonly [number, number])[] = lengthsOf('pencil').flatMap(
  (pencil) =>
    lengthsOf('eraser')
      .filter((eraser) => pencil - eraser >= 2 && pencil % 10 >= eraser % 10)
      .map((eraser) => [pencil, eraser] as const),
);

function pencilLonger(rng: Rng, tier: Grade1Item['tier']): Grade1Item {
  const [pencil, eraser] = pick(rng, PENCIL_AND_ERASER);
  const objects = coloured(
    rng,
    shuffle(rng, [
      ['pencil', pencil],
      ['eraser', eraser],
    ] as const),
  );
  return {
    ...base(tier, objects),
    story: { key: 'pencilLongerThanEraser' },
    steps: [{ kind: 'number', prompt: NO_PROMPT, answer: pencil - eraser, unit: 'cm' }],
    hints: hints(true, true),
  };
}

export const measureInCentimetres: Grade1Generator = (rng, tier) => {
  if (tier === 1) return single(rng, tier);
  const form = pick(rng, [
    'single',
    'single',
    'whichEight',
    'whichEight',
    'longer',
    'longer',
  ] as const);
  if (form === 'whichEight') return whichEight(rng, tier);
  if (form === 'longer') return pencilLonger(rng, tier);
  return single(rng, tier);
};
