// Word lists for the workbook kinds lent to CEC and LOOK stages: what a
// true/false sentence may name, and which pictures a child could mix up.
import { wordsLookAlike } from './look-alike-pictures';
import { lookAlike } from './look-wb/look-wb-look-alike-families';

/**
 * Things a CEC true/false sentence may name: bank words with a clear
 * picture, consonant-initial (so "a" always fits) with a plain -s plural.
 * Left out: people, body parts, uncountables (milk, jam), vowel-initial
 * words (egg, arm), -es plurals (fox, watch), unique things (sun, moon) and
 * two animals (b, l) about which a card would repeat a sentence that one of
 * the books prints: check-overlap finds it in the list of recordings.
 */
export const CEC_TRUE_FALSE_OBJECTS: readonly string[] = [
  'bag',
  'ball',
  'banana',
  'bear',
  'bird',
  'cake',
  'cap',
  'car',
  'cat',
  'clock',
  'cow',
  'doll',
  'door',
  'drum',
  'duck',
  'frog',
  'goat',
  'guitar',
  'hat',
  'hippo',
  'horse',
  'house',
  'jewel',
  'jug',
  'kettle',
  'key',
  'kite',
  'koala',
  'lamb',
  'lemon',
  'nest',
  'panda',
  'pear',
  'pen',
  'pig',
  'pizza',
  'plane',
  'quail',
  'quilt',
  'rabbit',
  'robot',
  'ruler',
  'shirt',
  'snail',
  'snake',
  'taxi',
  'tent',
  'tiger',
  'train',
  'uniform',
  'van',
  'vase',
  'vest',
  'volleyball',
  'whale',
  'zebra',
];

/** Colours a true/false card may name, when the stage has taught them. */
export const TRUE_FALSE_COLOR_WORDS: readonly string[] = [
  'red',
  'blue',
  'green',
  'yellow',
  'purple',
  'black',
];

/**
 * Pictures a child can tell apart on a board but mixes up at a glance in a small true/false scene:
 * two of one family never share one.
 */
const ALIKE_WHEN_SMALL: readonly (readonly string[])[] = [
  ['cat', 'lion', 'tiger'],
  ['goat', 'lamb'],
  ['noodles', 'mix'],
];

/** True when two words may not share a true/false scene. */
export function extraLookAlike(a: string, b: string): boolean {
  return (
    lookAlike(a, b) ||
    wordsLookAlike(a, b) ||
    ALIKE_WHEN_SMALL.some((family) => family.includes(a) && family.includes(b))
  );
}
