// true-false generator (pure): pictures and one sentence about them, built from a pair of
// sentences differing in one checkable word. Workbook by default; phase 2 lends it to CEC
// and LOOK "Từ mới" with the stage's own objects, colours and look-alike rule.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { lessonDrawPool } from '../../content/look-wb/look-wb-item-rules';
import { lookAlike } from '../../content/look-wb/look-wb-look-alike-families';
import { TRUE_FALSE_OBJECT_WORDS } from '../../content/look-wb/look-wb-true-false-objects';
import type {
  EnglishItem,
  EnglishSkillId,
  EnglishUnit,
  TrueFalseLayout,
} from '../../english-types';

export interface TrueFalseObject {
  readonly word: string;
  readonly plural: string;
  /** The stage's own picture; absent = the LOOK bank picture. */
  readonly picture?: string;
}

/** Where a pair's pictures and look-alike rule come from (phase 2 lends the kind). */
export interface TrueFalseSource {
  readonly colors: readonly { readonly word: string; readonly picture: string }[];
  readonly alike: (a: string, b: string) => boolean;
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

const objectPicture = (o: TrueFalseObject): string => o.picture ?? pictureOf(o.word);

const DEFAULT_SOURCE: TrueFalseSource = {
  colors: TRUE_FALSE_COLORS.map((word) => ({ word, picture: pictureOf(word) })),
  alike: lookAlike,
};

/** Two different entries of `pool`: the first is shown, the second is the swapped-in word. */
function twoOf<T>(rng: Rng, pool: readonly T[]): [T, T] {
  const [shown, other] = shuffle(rng, [...pool]);
  return [shown as T, other as T];
}

const unlike = (
  o: TrueFalseObject,
  others: readonly TrueFalseObject[],
  alike: TrueFalseSource['alike'],
): boolean => others.every((other) => !alike(o.word, other.word));

function colorPair(rng: Rng, source: TrueFalseSource): TrueFalsePair {
  const [shown, other] = twoOf(rng, source.colors);
  return {
    template: 'color',
    pictures: [shown.picture],
    trueSentence: `It's ${shown.word}.`,
    falseSentence: `It's ${other.word}.`,
  };
}

function singlePair(
  rng: Rng,
  objects: readonly TrueFalseObject[],
  main: readonly TrueFalseObject[],
  source: TrueFalseSource,
): TrueFalsePair {
  if (source.colors.length < 2 || (objects.length >= 2 && rng() < 0.5)) {
    const shown = pick(rng, main);
    const others = objects.filter((o) => unlike(o, [shown], source.alike));
    if (others.length === 0) return colorPair(rng, source);
    const other = pick(rng, others);
    return {
      template: 'object',
      pictures: [objectPicture(shown)],
      trueSentence: `It's a ${shown.word}.`,
      falseSentence: `It's a ${other.word}.`,
    };
  }
  return colorPair(rng, source);
}

/** One `main` object and two more that look nothing alike, plus a fourth unlike all three. */
function findScene(
  rng: Rng,
  objects: readonly TrueFalseObject[],
  main: readonly TrueFalseObject[],
  source: TrueFalseSource,
): TrueFalseObject[] | null {
  const chosen: TrueFalseObject[] = [pick(rng, main)];
  for (const object of shuffle(rng, [...objects])) {
    if (chosen.length < 4 && unlike(object, chosen, source.alike)) chosen.push(object);
  }
  return chosen.length === 4 ? chosen : null;
}

function scenePair(
  rng: Rng,
  objects: readonly TrueFalseObject[],
  main: readonly TrueFalseObject[],
  source: TrueFalseSource,
): TrueFalsePair {
  const scene = rng() < 0.5 ? null : findScene(rng, objects, main, source);
  if (!scene) {
    const thing = pick(rng, main);
    const [shown, other] = twoOf(rng, TRUE_FALSE_NUMBERS);
    const count = TRUE_FALSE_NUMBERS.indexOf(shown) + 2;
    return {
      template: 'count',
      pictures: Array.from({ length: count }, () => objectPicture(thing)),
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
    pictures: [a, b, c].map((o) => objectPicture(o)),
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
  source: TrueFalseSource = DEFAULT_SOURCE,
): TrueFalsePair {
  if (objects.length === 0) return colorPair(rng, source);
  const single = layout === undefined ? rng() < 0.5 : layout === 'single';
  return single ? singlePair(rng, objects, main, source) : scenePair(rng, objects, main, source);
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
