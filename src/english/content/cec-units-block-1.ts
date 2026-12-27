// CEC block 1 (Phase 1B-units): stages 9–15 — the A–D recog unit, the four
// single-letter units A–D, the E–H recog unit, and vocab review 1
// (numbers 1–12, colours, animals). Every appended stage has 10 rounds;
// `block: 'cec-1'` groups the block on the home and the map replay list.
import type { EnglishUnit } from '../english-types';
import { blockWords, cecUnit, letterWords, topicWords, unitWords } from './cec-unit-helpers';

/** Stages 9–15, in stage order. */
export const CEC_UNITS_BLOCK_1: readonly EnglishUnit[] = [
  cecUnit(
    9,
    'A–D nhận biết',
    ['en-letters-a-d', 'en-sounds-a-d', 'en-words-a-d'],
    blockWords('abcd', 'apple', 'banana', 'cat', 'dog'),
    { rounds: 10, block: 'cec-1' },
  ),
  cecUnit(
    10,
    'A',
    ['en-letters-a-d', 'en-sounds-a-d', 'en-words-a-d'],
    // `arm` is not a syllabus key word: the A unit has 3 key words and the
    // pool needs ≥ 4, so the body word `arm` fills the sound hunt.
    letterWords('a', 'apple', 'ant', 'alligator', 'arm'),
    { rounds: 10, block: 'cec-1' },
  ),
  cecUnit(
    11,
    'B',
    ['en-letters-a-d', 'en-sounds-a-d', 'en-words-a-d'],
    // The 5th B key word is not pinned down (ball/bird — see the coverage
    // report); both ride along so the hunt has ≥ 4 pictures either way.
    letterWords('b', 'banana', 'bear', 'bat', 'butterfly', 'ball', 'bird'),
    { rounds: 10, block: 'cec-1' },
  ),
  cecUnit(
    12,
    'C',
    ['en-letters-a-d', 'en-sounds-a-d', 'en-words-a-d'],
    // The 4th C key word is not pinned down (`clock` here; cookie/cow/cap
    // are the other candidates — see the coverage report).
    letterWords('c', 'cat', 'cake', 'car', 'clock'),
    { rounds: 10, block: 'cec-1' },
  ),
  cecUnit(
    13,
    'D',
    ['en-letters-a-d', 'en-sounds-a-d', 'en-words-a-d'],
    letterWords('d', 'dog', 'duck', 'dinosaur', 'drum'),
    { rounds: 10, block: 'cec-1' },
  ),
  cecUnit(
    14,
    'E–H nhận biết',
    ['en-letters-e-h', 'en-sounds-e-h', 'en-words-e-h'],
    blockWords('efgh', 'elephant', 'fish', 'guitar', 'hat'),
    { rounds: 10, block: 'cec-1' },
  ),
  cecUnit(
    15,
    'Ôn tập 1',
    [
      'en-letters-a-d',
      'en-sounds-a-d',
      'en-words-a-d',
      'en-letters-e-h',
      'en-sounds-e-h',
      'en-words-e-h',
      'en-topic-numbers',
      'en-topic-colors',
      'en-topic-animals',
    ],
    [
      ...topicWords('numbers'),
      ...unitWords('red', 'blue', 'green', 'yellow'),
      // Animals the child has met by now (A–H letters only); guitar/hat
      // fill the e-h pool (fish + elephant are only 2 e-h words here).
      ...unitWords('cat', 'dog', 'bird', 'fish', 'elephant', 'bear', 'guitar', 'hat'),
      ...blockWords('abcdefgh'),
    ],
    { rounds: 10, kind: 'review', block: 'cec-1' },
  ),
];
