// Look block 2 (Phase 2B): stages 18–24 — U3 and U4, each with a Words
// stage, a question-form Pattern stage, and a word-practice stage ('Luyện từ' until 3B wires the reading texts), closed by the
// block review (words + both pattern banks + initial phonics i–p).
import type { EnglishUnit } from '../../english-types';
import { lookUnit } from './look-unit-helpers';
import { LOOK_U3_WORDS, LOOK_U4_WORDS } from './look-word-bank-u1-u4';

/** Stages 18–24, in stage order. */
export const LOOK_UNITS_BLOCK_2: readonly EnglishUnit[] = [
  lookUnit(18, 'U3 Từ mới', ['en-look-u3-words'], LOOK_U3_WORDS, {
    kind: 'unit',
    block: 'look-2',
  }),
  lookUnit(19, 'U3 Câu hỏi', ['en-look-u3-pattern-questions'], LOOK_U3_WORDS, {
    block: 'look-2',
  }),
  lookUnit(20, 'U3 Luyện từ', ['en-look-u3-words'], LOOK_U3_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-2',
  }),
  lookUnit(21, 'U4 Từ mới', ['en-look-u4-words'], LOOK_U4_WORDS, {
    kind: 'unit',
    block: 'look-2',
  }),
  lookUnit(22, 'U4 Câu hỏi', ['en-look-u4-pattern-questions'], LOOK_U4_WORDS, {
    block: 'look-2',
  }),
  lookUnit(23, 'U4 Luyện từ', ['en-look-u4-words'], LOOK_U4_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-2',
  }),
  lookUnit(
    24,
    'Ôn tập 2',
    [
      'en-look-u3-words',
      'en-look-u3-pattern',
      'en-look-u3-pattern-questions',
      'en-look-u4-words',
      'en-look-u4-pattern',
      'en-look-u4-pattern-questions',
      'en-look-phonics-initial',
    ],
    [...LOOK_U3_WORDS, ...LOOK_U4_WORDS],
    { kind: 'review', rounds: 10, block: 'look-2' },
  ),
];
