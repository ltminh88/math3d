// CEC block 5 (Phase 1B-units): stages 34–39 — the single-letter units
// Q–T, the U–X recog unit, and vocab review 5 (emotions, colours,
// vegetables). R219 adds the book's VR5 vegetables (carrot, tomato, potato,
// corn, cabbage; onion was already in the bank), so VR5 drills them too.
import type { EnglishUnit } from '../english-types';
import { blockWords, cecUnit, letterWords, unitWords } from './cec-unit-helpers';

/** Stages 34–39, in stage order. */
export const CEC_UNITS_BLOCK_5: readonly EnglishUnit[] = [
  cecUnit(
    34,
    'Q',
    ['en-letters-q-t', 'en-sounds-q-t', 'en-words-q-t'],
    // The 3rd Q key word is not pinned down (`queen` and `quilt` both ride
    // along; `question` belongs to the Q–T recog unit — see the coverage
    // report).
    letterWords('q', 'quiet', 'quack', 'queen', 'quilt'),
    { rounds: 10, block: 'cec-5' },
  ),
  cecUnit(
    35,
    'R',
    ['en-letters-q-t', 'en-sounds-q-t', 'en-words-q-t'],
    letterWords('r', 'rabbit', 'rice', 'rainbow', 'rag', 'racket'),
    { rounds: 10, block: 'cec-5' },
  ),
  cecUnit(
    36,
    'S',
    ['en-letters-q-t', 'en-sounds-q-t', 'en-words-q-t'],
    letterWords('s', 'snake', 'sun', 'snail', 'spider', 'superhero'),
    { rounds: 10, block: 'cec-5' },
  ),
  cecUnit(
    37,
    'T',
    ['en-letters-q-t', 'en-sounds-q-t', 'en-words-q-t'],
    letterWords('t', 'tiger', 'tree', 'ten', 'tennis', 'tent'),
    { rounds: 10, block: 'cec-5' },
  ),
  cecUnit(
    38,
    'U–X nhận biết',
    ['en-letters-u-x', 'en-sounds-u-x', 'en-words-u-x'],
    blockWords('uvwx', 'umbrella', 'vampire', 'witch', 'x-ray'),
    { rounds: 10, block: 'cec-5' },
  ),
  cecUnit(
    39,
    'Ôn tập 5',
    [
      'en-letters-q-t',
      'en-sounds-q-t',
      'en-words-q-t',
      'en-letters-u-x',
      'en-sounds-u-x',
      'en-words-u-x',
      'en-topic-emotions',
      'en-topic-colors',
      'en-topic-vegetables',
    ],
    // A review drills its whole block (1A invariant): the q-t and u-x recog
    // words ride along so every block skill has a ≥ 4-word pool here.
    [
      ...unitWords(
        'happy',
        'sad',
        'tired',
        'hungry',
        'red',
        'blue',
        'green',
        'yellow',
        'carrot',
        'tomato',
        'potato',
        'corn',
        'cabbage',
        'onion',
        'question',
        'rainbow',
        'sun',
        'tiger',
        'umbrella',
        'vampire',
        'witch',
        'x-ray',
      ),
      ...blockWords('qrstuvwx'),
    ],
    { rounds: 10, kind: 'review', block: 'cec-5' },
  ),
];
