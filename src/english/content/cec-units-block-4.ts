// CEC block 4 (Phase 1B-units): stages 28–33 — the single-letter units
// M–P, the Q–T recog unit, and vocab review 4 (o'clock 2/4/6/10, face parts).
import type { EnglishUnit } from '../english-types';
import { blockWords, cecUnit, letterWords, unitWords } from './cec-unit-helpers';

/** Stages 28–33, in stage order. */
export const CEC_UNITS_BLOCK_4: readonly EnglishUnit[] = [
  cecUnit(
    28,
    'M',
    ['en-letters-m-p', 'en-sounds-m-p', 'en-words-m-p'],
    // The 6th M key word is not pinned down (`mouse` here; `mother` is the
    // other candidate — see the coverage report).
    letterWords('m', 'monkey', 'milk', 'monster', 'mushroom', 'moon', 'mouse'),
    { rounds: 10, block: 'cec-4' },
  ),
  cecUnit(
    29,
    'N',
    ['en-letters-m-p', 'en-sounds-m-p', 'en-words-m-p'],
    letterWords('n', 'nest', 'nut', 'nap', 'ninja'),
    { rounds: 10, block: 'cec-4' },
  ),
  cecUnit(
    30,
    'O',
    ['en-letters-m-p', 'en-sounds-m-p', 'en-words-m-p'],
    // `orange` is not a syllabus key word: the O unit has 3 key words and
    // the pool needs ≥ 4, so `orange` fills the sound hunt.
    letterWords('o', 'octopus', 'onion', 'ostrich', 'orange'),
    { rounds: 10, block: 'cec-4' },
  ),
  cecUnit(
    31,
    'P',
    ['en-letters-m-p', 'en-sounds-m-p', 'en-words-m-p'],
    letterWords('p', 'pig', 'panda', 'pirate', 'parrot', 'princess', 'popcorn', 'pear'),
    { rounds: 10, block: 'cec-4' },
  ),
  cecUnit(
    32,
    'Q–T nhận biết',
    ['en-letters-q-t', 'en-sounds-q-t', 'en-words-q-t'],
    blockWords('qrst', 'question', 'rainbow', 'sun', 'tiger'),
    { rounds: 10, block: 'cec-4' },
  ),
  cecUnit(
    33,
    'Ôn tập 4',
    [
      'en-letters-m-p',
      'en-sounds-m-p',
      'en-words-m-p',
      'en-letters-q-t',
      'en-sounds-q-t',
      'en-words-q-t',
      'en-topic-numbers',
      'en-topic-body',
    ],
    // A review drills its whole block (1A invariant): the m-p and q-t recog
    // words ride along so every block skill has a ≥ 4-word pool here.
    [
      ...unitWords(
        'two',
        'four',
        'six',
        'ten',
        'eye',
        'nose',
        'mouth',
        'ear',
        'face',
        'hair',
        'monkey',
        'nest',
        'octopus',
        'pig',
        'question',
        'rainbow',
        'sun',
        'tiger',
      ),
      ...blockWords('mnopqrst'),
    ],
    { rounds: 10, kind: 'review', block: 'cec-4' },
  ),
];
