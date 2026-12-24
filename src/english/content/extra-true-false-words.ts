// Word lists for the workbook kinds lent to CEC and LOOK stages: what a
// true/false sentence may name, and which pictures a child could mix up.
import { lookAlike } from './look-wb/look-wb-look-alike-families';

/**
 * Things a CEC true/false sentence may name: bank words with a clear
 * picture, consonant-initial (so "a" always fits) with a plain -s plural.
 * Left out: people, body parts, uncountables (milk, jam), vowel-initial
 * words (egg, arm), -es plurals (fox, watch) and unique things (sun, moon).
 */
export const CEC_TRUE_FALSE_OBJECTS: readonly string[] = [
  'bag',
  'ball',
  'banana',
  'bat',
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
  'lion',
  'nest',
  'nut',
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
  'sock',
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
 * Picture families a child could mix up at a glance, on top of the LOOK
 * workbook families: two of one family never share a true/false scene.
 */
export const EXTRA_LOOK_ALIKE_FAMILIES: readonly (readonly string[])[] = [
  ['ball', 'volleyball'],
  ['car', 'taxi', 'van'],
  ['bird', 'duck', 'quail'],
  ['bear', 'panda', 'koala'],
  ['cat', 'lion', 'tiger'],
  ['goat', 'lamb'],
  ['jug', 'kettle', 'vase'],
  ['uniform', 'shirt', 'vest'],
  ['noodles', 'mix'],
];

/** Workbook look-alike families plus the CEC pairs above. */
export function extraLookAlike(a: string, b: string): boolean {
  return (
    lookAlike(a, b) ||
    EXTRA_LOOK_ALIKE_FAMILIES.some((family) => family.includes(a) && family.includes(b))
  );
}
