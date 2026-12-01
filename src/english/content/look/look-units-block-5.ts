// Look block 5 (Phase 2B): stages 39–45 — U9 and U10, each with a Words
// stage, a question-form Pattern stage, and a word-practice stage ('Luyện từ' until 3B wires the reading texts), closed by the
// block review (words + both pattern banks + short vowels i/o).
import type { EnglishUnit } from '../../english-types';
import { lookUnit } from './look-unit-helpers';
import { LOOK_U9_WORDS, LOOK_U10_WORDS } from './look-word-bank-u9-u12';

/** Stages 39–45, in stage order. */
export const LOOK_UNITS_BLOCK_5: readonly EnglishUnit[] = [
  lookUnit(39, 'U9 Từ mới', ['en-look-u9-words'], LOOK_U9_WORDS, {
    kind: 'unit',
    block: 'look-5',
  }),
  lookUnit(40, 'U9 Câu hỏi', ['en-look-u9-pattern-questions'], LOOK_U9_WORDS, {
    block: 'look-5',
  }),
  lookUnit(41, 'U9 Luyện từ', ['en-look-u9-words'], LOOK_U9_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-5',
  }),
  lookUnit(42, 'U10 Từ mới', ['en-look-u10-words'], LOOK_U10_WORDS, {
    kind: 'unit',
    block: 'look-5',
  }),
  lookUnit(43, 'U10 Câu hỏi', ['en-look-u10-pattern-questions'], LOOK_U10_WORDS, {
    block: 'look-5',
  }),
  lookUnit(44, 'U10 Luyện từ', ['en-look-u10-words'], LOOK_U10_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-5',
  }),
  lookUnit(
    45,
    'Ôn tập 5',
    [
      'en-look-u9-words',
      'en-look-u9-pattern',
      'en-look-u9-pattern-questions',
      'en-look-u10-words',
      'en-look-u10-pattern',
      'en-look-u10-pattern-questions',
      'en-look-phonics-short-vowels',
    ],
    [...LOOK_U9_WORDS, ...LOOK_U10_WORDS],
    { kind: 'review', rounds: 10, block: 'look-5' },
  ),
];
