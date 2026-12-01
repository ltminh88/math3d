// Look block 3 (Phase 2B): stages 25–31 — U5 and U6, each with a Words
// stage, a question-form Pattern stage, and a word-practice stage ('Luyện từ' until 3B wires the reading texts), closed by the
// block review (words + both pattern banks + initial phonics q–z).
import type { EnglishUnit } from '../../english-types';
import { lookUnit } from './look-unit-helpers';
import { LOOK_U5_WORDS, LOOK_U6_WORDS } from './look-word-bank-u5-u8';

/** Stages 25–31, in stage order. */
export const LOOK_UNITS_BLOCK_3: readonly EnglishUnit[] = [
  lookUnit(25, 'U5 Từ mới', ['en-look-u5-words'], LOOK_U5_WORDS, {
    kind: 'unit',
    block: 'look-3',
  }),
  lookUnit(26, 'U5 Câu hỏi', ['en-look-u5-pattern-questions'], LOOK_U5_WORDS, {
    block: 'look-3',
  }),
  lookUnit(27, 'U5 Luyện từ', ['en-look-u5-words'], LOOK_U5_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-3',
  }),
  lookUnit(28, 'U6 Từ mới', ['en-look-u6-words'], LOOK_U6_WORDS, {
    kind: 'unit',
    block: 'look-3',
  }),
  lookUnit(29, 'U6 Câu hỏi', ['en-look-u6-pattern-questions'], LOOK_U6_WORDS, {
    block: 'look-3',
  }),
  lookUnit(30, 'U6 Luyện từ', ['en-look-u6-words'], LOOK_U6_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-3',
  }),
  lookUnit(
    31,
    'Ôn tập 3',
    [
      'en-look-u5-words',
      'en-look-u5-pattern',
      'en-look-u5-pattern-questions',
      'en-look-u6-words',
      'en-look-u6-pattern',
      'en-look-u6-pattern-questions',
      'en-look-phonics-initial',
    ],
    [...LOOK_U5_WORDS, ...LOOK_U6_WORDS],
    { kind: 'review', rounds: 10, block: 'look-3' },
  ),
];
