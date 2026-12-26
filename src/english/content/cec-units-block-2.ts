// CEC block 2 (Phase 1B-units): stages 16–21 — the single-letter units
// E–H, the I–L recog unit, and vocab review 2 (colours, count to 5, shapes).
// R219 adds the book's 4 VR2 shapes (circle, square, triangle, rectangle)
// plus star and heart to the shapes topic, so VR2 drills them too.
import type { EnglishUnit } from '../english-types';
import { blockWords, cecUnit, letterWords, unitWords } from './cec-unit-helpers';

/** Stages 16–21, in stage order. */
export const CEC_UNITS_BLOCK_2: readonly EnglishUnit[] = [
  cecUnit(
    16,
    'E',
    ['en-letters-e-h', 'en-sounds-e-h', 'en-words-e-h'],
    // `eye` is not a syllabus key word: the E unit has 3 key words and the
    // pool needs ≥ 4, so the body word `eye` fills the sound hunt.
    letterWords('e', 'elephant', 'egg', 'eat', 'eye'),
    { rounds: 10, block: 'cec-2' },
  ),
  cecUnit(
    17,
    'F',
    ['en-letters-e-h', 'en-sounds-e-h', 'en-words-e-h'],
    // The 4th F key word is not pinned down (fox/frog — see the coverage
    // report); both ride along so the hunt has ≥ 4 pictures either way.
    letterWords('f', 'fish', 'fairy', 'flower', 'fox', 'frog'),
    { rounds: 10, block: 'cec-2' },
  ),
  cecUnit(
    18,
    'G',
    ['en-letters-e-h', 'en-sounds-e-h', 'en-words-e-h'],
    // `grapes` is the letter sentence's food word, not a syllabus key word:
    // the G unit has 3 key words and the pool needs ≥ 4.
    letterWords('g', 'guitar', 'girl', 'gorilla', 'grapes'),
    { rounds: 10, block: 'cec-2' },
  ),
  cecUnit(
    19,
    'H',
    ['en-letters-e-h', 'en-sounds-e-h', 'en-words-e-h'],
    // The 4th H key word is not pinned down (`house` here; `hand` is the
    // other candidate — see the coverage report).
    letterWords('h', 'hat', 'horse', 'hippo', 'house'),
    { rounds: 10, block: 'cec-2' },
  ),
  cecUnit(
    20,
    'I–L nhận biết',
    ['en-letters-i-l', 'en-sounds-i-l', 'en-words-i-l'],
    blockWords('ijkl', 'igloo', 'juice', 'kangaroo', 'lion'),
    { rounds: 10, block: 'cec-2' },
  ),
  cecUnit(
    21,
    'Ôn tập 2',
    [
      'en-letters-e-h',
      'en-sounds-e-h',
      'en-words-e-h',
      'en-letters-i-l',
      'en-sounds-i-l',
      'en-words-i-l',
      'en-topic-colors',
      'en-topic-numbers',
      'en-topic-shapes',
    ],
    // A review drills its whole block (1A invariant): the e-h and i-l recog
    // words ride along so every block skill has a ≥ 4-word pool here.
    [
      ...unitWords(
        'red',
        'blue',
        'green',
        'yellow',
        'pink',
        'one',
        'two',
        'three',
        'four',
        'five',
        'circle',
        'square',
        'triangle',
        'rectangle',
        'star',
        'heart',
        'elephant',
        'fish',
        'guitar',
        'hat',
        'igloo',
        'juice',
        'kangaroo',
        'lion',
      ),
      ...blockWords('efghijkl'),
    ],
    { rounds: 10, kind: 'review', block: 'cec-2' },
  ),
];
