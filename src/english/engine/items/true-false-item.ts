// true-false generator (LOOK workbook, pure): pictures from the LOOK word bank and one sentence
// about them. Each item is built from a pair of sentences that differ in exactly one word the
// child can check in the pictures (an object, a colour or a number), then shows one of the two.
// One picture: "It's a kite." / "It's red.". A scene (a row of pictures): "There are three
// balls." / "There's a car.". Nouns are consonant-initial with a plain -s plural, so "a" and
// the plural never need a special case; colours are the clearly different ones that also show
// up on a light card.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import type { EnglishItem, EnglishSkillId } from '../../english-types';

export interface TrueFalseObject {
  readonly word: string;
  readonly plural: string;
}

const object = (word: string): TrueFalseObject => ({ word, plural: `${word}s` });

export const TRUE_FALSE_OBJECTS: readonly TrueFalseObject[] = [
  'pencil',
  'book',
  'bag',
  'ruler',
  'ball',
  'kite',
  'robot',
  'car',
  'train',
  'balloon',
  'drum',
  'bike',
].map(object);

export const TRUE_FALSE_COLORS: readonly string[] = [
  'red',
  'blue',
  'green',
  'yellow',
  'purple',
  'black',
];

export const TRUE_FALSE_NUMBERS: readonly string[] = ['two', 'three', 'four'];

export type TrueFalseTemplate = 'object' | 'color' | 'count' | 'find';

export interface TrueFalsePair {
  readonly template: TrueFalseTemplate;
  readonly pictures: readonly string[];
  readonly trueSentence: string;
  readonly falseSentence: string;
}

function pictureOf(word: string): string {
  const picture = lookWordByName(word)?.picture;
  if (!picture) throw new Error(`true-false: no LOOK picture for "${word}"`);
  return picture;
}

/** Two different entries of `pool`: the first is shown, the second is the swapped-in word. */
function twoOf<T>(rng: Rng, pool: readonly T[]): [T, T] {
  const [shown, other] = shuffle(rng, [...pool]);
  return [shown as T, other as T];
}

function singlePair(rng: Rng): TrueFalsePair {
  if (rng() < 0.5) {
    const [shown, other] = twoOf(rng, TRUE_FALSE_OBJECTS);
    return {
      template: 'object',
      pictures: [pictureOf(shown.word)],
      trueSentence: `It's a ${shown.word}.`,
      falseSentence: `It's a ${other.word}.`,
    };
  }
  const [shown, other] = twoOf(rng, TRUE_FALSE_COLORS);
  return {
    template: 'color',
    pictures: [pictureOf(shown)],
    trueSentence: `It's ${shown}.`,
    falseSentence: `It's ${other}.`,
  };
}

function scenePair(rng: Rng): TrueFalsePair {
  if (rng() < 0.5) {
    const thing = pick(rng, TRUE_FALSE_OBJECTS);
    const [shown, other] = twoOf(rng, TRUE_FALSE_NUMBERS);
    const count = TRUE_FALSE_NUMBERS.indexOf(shown) + 2;
    return {
      template: 'count',
      pictures: Array.from({ length: count }, () => pictureOf(thing.word)),
      trueSentence: `There are ${shown} ${thing.plural}.`,
      falseSentence: `There are ${other} ${thing.plural}.`,
    };
  }
  const [a, b, c, missing] = shuffle(rng, [...TRUE_FALSE_OBJECTS]) as TrueFalseObject[];
  const scene = [a, b, c] as TrueFalseObject[];
  const named = pick(rng, scene);
  return {
    template: 'find',
    pictures: scene.map((o) => pictureOf(o.word)),
    trueSentence: `There's a ${named.word}.`,
    falseSentence: `There's a ${(missing as TrueFalseObject).word}.`,
  };
}

/** One picture set with its true sentence and the one-word-off false sentence. */
export function trueFalsePair(rng: Rng): TrueFalsePair {
  return rng() < 0.5 ? singlePair(rng) : scenePair(rng);
}

export function trueFalseItem(skillId: EnglishSkillId, rng: Rng): EnglishItem {
  const pair = trueFalsePair(rng);
  const answer = rng() < 0.5;
  return {
    kind: 'true-false',
    skillId,
    source: 'own',
    pictures: pair.pictures,
    sentence: answer ? pair.trueSentence : pair.falseSentence,
    answer,
  };
}
