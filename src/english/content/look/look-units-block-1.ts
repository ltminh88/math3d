// Look block 1 (Phase 2B): stages 11–17 — U1 and U2, each with a Words
// stage, a question-form Pattern stage, and a word-practice stage ('Luyện từ' until 3B wires the reading texts), closed by the
// block review (words + both pattern banks + initial phonics a–h).
import type { EnglishUnit } from '../../english-types';
import { lookUnit } from './look-unit-helpers';
import { LOOK_U1_WORDS, LOOK_U2_WORDS } from './look-word-bank-u1-u4';

/** Stages 11–17, in stage order. */
export const LOOK_UNITS_BLOCK_1: readonly EnglishUnit[] = [
  lookUnit(11, 'U1 Từ mới', ['en-look-u1-words'], LOOK_U1_WORDS, {
    kind: 'unit',
    block: 'look-1',
  }),
  lookUnit(12, 'U1 Câu hỏi', ['en-look-u1-pattern-questions'], LOOK_U1_WORDS, {
    block: 'look-1',
  }),
  lookUnit(13, 'U1 Luyện từ', ['en-look-u1-words'], LOOK_U1_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-1',
  }),
  lookUnit(14, 'U2 Từ mới', ['en-look-u2-words'], LOOK_U2_WORDS, {
    kind: 'unit',
    block: 'look-1',
  }),
  lookUnit(15, 'U2 Câu hỏi', ['en-look-u2-pattern-questions'], LOOK_U2_WORDS, {
    block: 'look-1',
  }),
  lookUnit(16, 'U2 Luyện từ', ['en-look-u2-words'], LOOK_U2_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-1',
  }),
  lookUnit(
    17,
    'Ôn tập 1',
    [
      'en-look-u1-words',
      'en-look-u1-pattern',
      'en-look-u1-pattern-questions',
      'en-look-u2-words',
      'en-look-u2-pattern',
      'en-look-u2-pattern-questions',
      'en-look-phonics-initial',
    ],
    [...LOOK_U1_WORDS, ...LOOK_U2_WORDS],
    { kind: 'review', rounds: 10, block: 'look-1' },
  ),
];
