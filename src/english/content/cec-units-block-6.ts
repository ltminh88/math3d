// CEC block 6 (Phase 1B-units): stages 40–45 — the single-letter units
// U–X, the W–Z recog unit, and vocab review 6 (nature, colours, routines).
// R219 adds the book's VR6 routines (wake up, wash, eat breakfast, go to
// school, sleep) to the routines topic, so VR6 drills them too.
import type { EnglishUnit } from '../english-types';
import { blockWords, cecUnit, letterWords, topicWords, unitWords } from './cec-unit-helpers';

/** Stages 40–45, in stage order. */
export const CEC_UNITS_BLOCK_6: readonly EnglishUnit[] = [
  cecUnit(
    40,
    'U',
    ['en-letters-u-x', 'en-sounds-u-x', 'en-words-u-x'],
    // The 3rd U key word is not pinned down (`uncle` and `up` both ride
    // along — see the coverage report).
    letterWords('u', 'umbrella', 'unicorn', 'uncle', 'up'),
    { rounds: 10, block: 'cec-6' },
  ),
  cecUnit(
    41,
    'V',
    ['en-letters-u-x', 'en-sounds-u-x', 'en-words-u-x'],
    // `vet` is the letter sentence's word, not a syllabus key word: the V
    // unit has 3 key words and the pool needs ≥ 4. The 3rd key word is not
    // pinned down (`violin` here; vase/volcano are the other candidates).
    letterWords('v', 'vampire', 'van', 'violin', 'vet'),
    { rounds: 10, block: 'cec-6' },
  ),
  cecUnit(
    42,
    'W',
    ['en-letters-u-x', 'en-sounds-u-x', 'en-words-u-x'],
    letterWords('w', 'whale', 'water', 'witch', 'watch'),
    { rounds: 10, block: 'cec-6' },
  ),
  cecUnit(
    43,
    'X',
    ['en-letters-u-x', 'en-sounds-u-x', 'en-words-u-x'],
    // `axe` is the X unit's end-sound key word, but the engine's pools filter
    // by FIRST letter, so `axe` (a) and `box` (b) can never be served by a
    // u–x skill — they are taught as A/B words in stages 1 and 8 instead.
    // The unit drills the two x-words and reviews U/V (umbrella, vampire)
    // to fill the pool; the missing end-sound kind is a gap for 3B (see the
    // coverage report).
    letterWords('x', 'x-ray', 'xylophone', 'umbrella', 'vampire'),
    { rounds: 10, block: 'cec-6' },
  ),
  cecUnit(
    44,
    'W–Z nhận biết',
    [
      'en-letters-u-x',
      'en-sounds-u-x',
      'en-words-u-x',
      'en-letters-y-z',
      'en-sounds-y-z',
      'en-words-y-z',
    ],
    // The book's 4 words straddle two letter blocks (witch/x-ray are u–x,
    // yo-yo/zebra are y–z), so the unit carries both blocks' skills; the
    // u–x pool needs 2 more u–x words (umbrella, vampire from the U–X
    // recog unit) and the y–z pool 2 more y–z words (yellow, yogurt).
    blockWords(
      'wxyz',
      'yo-yo',
      'witch',
      'zebra',
      'x-ray',
      'umbrella',
      'vampire',
      'yellow',
      'yogurt',
    ),
    { rounds: 10, block: 'cec-6' },
  ),
  cecUnit(
    45,
    'Ôn tập 6',
    [
      'en-letters-u-x',
      'en-sounds-u-x',
      'en-words-u-x',
      'en-letters-y-z',
      'en-sounds-y-z',
      'en-words-y-z',
      'en-topic-nature',
      'en-topic-colors',
      'en-topic-routines',
    ],
    [
      ...topicWords('nature'),
      ...topicWords('routines'),
      ...unitWords('red', 'blue', 'green', 'yellow'),
      // A review drills its whole block (1A invariant): the u-x and y-z
      // recog words ride along so every block skill has a ≥ 4-word pool.
      ...unitWords('umbrella', 'vampire', 'witch', 'x-ray', 'yo-yo', 'zebra', 'yogurt'),
      ...blockWords('uvwxyz'),
    ],
    { rounds: 10, kind: 'review', block: 'cec-6' },
  ),
];
