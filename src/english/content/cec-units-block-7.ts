// CEC block 7 (Phase 1B-units): stages 46–49 — the single-letter units
// Y and Z, and the two A–Z alphabet-order reviews. The alphabet stages
// drill `en-alphabet-order` only (the book's dot-to-dot / chart /
// missing-letter trains); their 26 words are the alphabet strip, one word
// per letter, so the strip is visible in the unit table.
import type { EnglishUnit } from '../english-types';
import { blockWords, cecUnit, letterWords, unitWords } from './cec-unit-helpers';

/** The alphabet strip: one bank word per letter, in A–Z order, plus yellow
 * and yogurt so the y-z pool reaches 4 words in the two review stages. */
const ALPHABET_WORDS = unitWords(
  'apple',
  'banana',
  'cat',
  'dog',
  'elephant',
  'fish',
  'guitar',
  'hat',
  'iguana',
  'jam',
  'kangaroo',
  'lion',
  'monkey',
  'nest',
  'octopus',
  'panda',
  'queen',
  'rabbit',
  'snake',
  'tiger',
  'umbrella',
  'vampire',
  'whale',
  'x-ray',
  'yo-yo',
  'zebra',
  'yellow',
  'yogurt',
);

/** Stages 46–49, in stage order. */
export const CEC_UNITS_BLOCK_7: readonly EnglishUnit[] = [
  cecUnit(
    46,
    'Y',
    ['en-letters-y-z', 'en-sounds-y-z', 'en-words-y-z'],
    // The 4th Y key word is not pinned down (`yellow` here; `yarn` is the
    // other candidate — see the coverage report).
    letterWords('y', 'yo-yo', 'yogurt', 'yeti', 'yellow'),
    { rounds: 10, block: 'cec-7' },
  ),
  cecUnit(
    47,
    'Z',
    ['en-letters-y-z', 'en-sounds-y-z', 'en-words-y-z'],
    // The 5th Z key word is `zoo` (R219: a concrete noun, easy to draw, and
    // children know zoos; `zero` would overlap the numbers topic and `zip`
    // was already in the bank). It was already a bank word (SVG_ZOO).
    letterWords('z', 'zebra', 'zigzag', 'zip', 'zombie', 'zoo'),
    { rounds: 10, block: 'cec-7' },
  ),
  // A review drills its whole block (1A invariant): the alphabet stages
  // also carry the y-z block skills.
  cecUnit(
    48,
    'A–Z · Xếp chữ 1',
    ['en-alphabet-order', 'en-letters-y-z', 'en-sounds-y-z', 'en-words-y-z'],
    [...ALPHABET_WORDS, ...blockWords('yz')],
    {
      rounds: 10,
      kind: 'review',
      block: 'cec-7',
    },
  ),
  cecUnit(
    49,
    'A–Z · Xếp chữ 2',
    ['en-alphabet-order', 'en-letters-y-z', 'en-sounds-y-z', 'en-words-y-z'],
    [...ALPHABET_WORDS, ...blockWords('yz')],
    {
      rounds: 10,
      kind: 'review',
      block: 'cec-7',
    },
  ),
];
