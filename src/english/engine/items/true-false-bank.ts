// The true/false bank: what a card may name. Nouns are consonant-initial
// with a plain -s plural, so "a" and the plural never need a special case;
// colours are the clearly different ones that also show up on a light card.
import { TRUE_FALSE_OBJECT_WORDS } from '../../content/look-wb/look-wb-true-false-objects';

export interface TrueFalseObject {
  readonly word: string;
  readonly plural: string;
  /** The stage's own picture; absent = the LOOK bank picture. */
  readonly picture?: string;
}

/** Where a pair's pictures and look-alike rule come from when the kind is lent. */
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
