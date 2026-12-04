// true-false generator (LOOK workbook, pure): pictures from the LOOK word bank and one sentence
// about them. Each item is built from a pair of sentences that differ in exactly one word the
// child can check in the pictures (an object, a colour or a number), then shows one of the two.
// One picture: "It's a kite." / "It's red.". A scene (a row of pictures): "There are three
// balls." / "There's a car.". Nouns are consonant-initial with a plain -s plural, so "a" and
// the plural never need a special case; colours are the clearly different ones that also show
// up on a light card. A stage names only the objects it has taught (the Starter has none, so
// it checks colours only), and the swapped-in object never looks like one on the card. A lesson
// mostly puts its own unit's object on the card.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { lessonDrawPool } from '../../content/look-wb/look-wb-item-rules';
import { lookAlike } from '../../content/look-wb/look-wb-look-alike-families';
import { TRUE_FALSE_OBJECT_WORDS } from '../../content/look-wb/look-wb-true-false-objects';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

export interface TrueFalseObject {
  readonly word: string;
  readonly plural: string;
}

export const TRUE_FALSE_OBJECTS: readonly TrueFalseObject[] = TRUE_FALSE_OBJECT_WORDS.map(
  (word) => ({ word, plural: `${word}s` }),
);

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

/** One picture ("It's a kite.") or a row of pictures ("There are three cows."). */
export type TrueFalseLayout = 'single' | 'row';

export interface TrueFalsePair {
  readonly template: TrueFalseTemplate;
  readonly pictures: readonly string[];
  readonly trueSentence: string;
  readonly falseSentence: string;
}

/** The objects a unit has taught (its `words` are every word its stage has taught). */
export function trueFalseObjectsFor(unit: Pick<EnglishUnit, 'words'>): readonly TrueFalseObject[] {
  const known = new Set(unit.words.map((w) => w.word));
  return TRUE_FALSE_OBJECTS.filter((o) => known.has(o.word));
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

const unlike = (o: TrueFalseObject, others: readonly TrueFalseObject[]): boolean =>
  others.every((other) => !lookAlike(o.word, other.word));

function colorPair(rng: Rng): TrueFalsePair {
  const [shown, other] = twoOf(rng, TRUE_FALSE_COLORS);
  return {
    template: 'color',
    pictures: [pictureOf(shown)],
    trueSentence: `It's ${shown}.`,
    falseSentence: `It's ${other}.`,
  };
}

function singlePair(
  rng: Rng,
  objects: readonly TrueFalseObject[],
  main: readonly TrueFalseObject[],
): TrueFalsePair {
  if (objects.length >= 2 && rng() < 0.5) {
    const shown = pick(rng, main);
    const others = objects.filter((o) => unlike(o, [shown]));
    if (others.length === 0) return colorPair(rng);
    const other = pick(rng, others);
    return {
      template: 'object',
      pictures: [pictureOf(shown.word)],
      trueSentence: `It's a ${shown.word}.`,
      falseSentence: `It's a ${other.word}.`,
    };
  }
  return colorPair(rng);
}

/** One `main` object and two more that look nothing alike, plus a fourth unlike all three. */
function findScene(
  rng: Rng,
  objects: readonly TrueFalseObject[],
  main: readonly TrueFalseObject[],
): TrueFalseObject[] | null {
  const chosen: TrueFalseObject[] = [pick(rng, main)];
  for (const object of shuffle(rng, [...objects])) {
    if (chosen.length < 4 && unlike(object, chosen)) chosen.push(object);
  }
  return chosen.length === 4 ? chosen : null;
}

function scenePair(
  rng: Rng,
  objects: readonly TrueFalseObject[],
  main: readonly TrueFalseObject[],
): TrueFalsePair {
  const scene = rng() < 0.5 ? null : findScene(rng, objects, main);
  if (!scene) {
    const thing = pick(rng, main);
    const [shown, other] = twoOf(rng, TRUE_FALSE_NUMBERS);
    const count = TRUE_FALSE_NUMBERS.indexOf(shown) + 2;
    return {
      template: 'count',
      pictures: Array.from({ length: count }, () => pictureOf(thing.word)),
      trueSentence: `There are ${shown} ${thing.plural}.`,
      falseSentence: `There are ${other} ${thing.plural}.`,
    };
  }
  const [a, b, c, missing] = scene as [
    TrueFalseObject,
    TrueFalseObject,
    TrueFalseObject,
    TrueFalseObject,
  ];
  const named = pick(rng, [a, b, c]);
  return {
    template: 'find',
    pictures: [a, b, c].map((o) => pictureOf(o.word)),
    trueSentence: `There's a ${named.word}.`,
    falseSentence: `There's a ${missing.word}.`,
  };
}

/**
 * One picture set with its true sentence and the one-word-off false sentence. The card's main
 * object comes from `main` (default: any of `objects`); `layout` fixes one picture or a row.
 */
export function trueFalsePair(
  rng: Rng,
  objects: readonly TrueFalseObject[] = TRUE_FALSE_OBJECTS,
  main: readonly TrueFalseObject[] = objects,
  layout?: TrueFalseLayout,
): TrueFalsePair {
  if (objects.length === 0) return colorPair(rng);
  const single = layout === undefined ? rng() < 0.5 : layout === 'single';
  return single ? singlePair(rng, objects, main) : scenePair(rng, objects, main);
}

export function trueFalseItem(
  skillId: EnglishSkillId,
  unit: EnglishUnit,
  rng: Rng,
  layout?: TrueFalseLayout,
): EnglishItem {
  const objects = trueFalseObjectsFor(unit);
  const main = lessonDrawPool(unit, objects, (o) => o.word, rng);
  const pair = trueFalsePair(rng, objects, main, layout);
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
