// CEC block 3 (Phase 1B-units): stages 22–27 — the single-letter units
// I–L, the M–P recog unit, and vocab review 3 (body parts, fruit, colours).
import type { EnglishUnit } from '../english-types';
import { blockWords, cecUnit, letterWords, topicWords, unitWords } from './cec-unit-helpers';

/** Stages 22–27, in stage order. */
export const CEC_UNITS_BLOCK_3: readonly EnglishUnit[] = [
  cecUnit(
    22,
    'I',
    ['en-letters-i-l', 'en-sounds-i-l', 'en-words-i-l'],
    // `ice` is not a syllabus key word: the I unit has 3 key words and the
    // pool needs ≥ 4, so `ice` fills the sound hunt.
    letterWords('i', 'insect', 'iguana', 'igloo', 'ice'),
    { rounds: 10, block: 'cec-3' },
  ),
  cecUnit(
    23,
    'J',
    ['en-letters-i-l', 'en-sounds-i-l', 'en-words-i-l'],
    // The 5th J key word is not pinned down (`jump` here; `jellyfish` is
    // the other candidate — see the coverage report).
    letterWords('j', 'juice', 'jam', 'jelly', 'jacket', 'jump'),
    { rounds: 10, block: 'cec-3' },
  ),
  cecUnit(
    24,
    'K',
    ['en-letters-i-l', 'en-sounds-i-l', 'en-words-i-l'],
    // `koala` is not a syllabus key word: the K unit has 3 key words and
    // the pool needs ≥ 4, so `koala` fills the sound hunt.
    letterWords('k', 'king', 'kite', 'kangaroo', 'koala'),
    { rounds: 10, block: 'cec-3' },
  ),
  cecUnit(
    25,
    'L',
    ['en-letters-i-l', 'en-sounds-i-l', 'en-words-i-l'],
    letterWords('l', 'lion', 'lemon', 'leaves', 'lollipop'),
    { rounds: 10, block: 'cec-3' },
  ),
  cecUnit(
    26,
    'M–P nhận biết',
    ['en-letters-m-p', 'en-sounds-m-p', 'en-words-m-p'],
    blockWords('mnop', 'monkey', 'nest', 'octopus', 'pig'),
    { rounds: 10, block: 'cec-3' },
  ),
  cecUnit(
    27,
    'Ôn tập 3',
    [
      'en-letters-i-l',
      'en-sounds-i-l',
      'en-words-i-l',
      'en-letters-m-p',
      'en-sounds-m-p',
      'en-words-m-p',
      'en-topic-body',
      'en-topic-fruit',
      'en-topic-colors',
    ],
    [
      ...topicWords('body'),
      ...topicWords('fruit'),
      ...unitWords('red', 'blue', 'green', 'yellow'),
      // A review drills its whole block (1A invariant): the i-l and m-p
      // recog words ride along so every block skill has a ≥ 4-word pool.
      ...unitWords('igloo', 'juice', 'kangaroo', 'lion', 'monkey', 'nest', 'octopus', 'pig'),
      ...blockWords('ijklmnop'),
    ],
    { rounds: 10, kind: 'review', block: 'cec-3' },
  ),
];
