// Look block 4 (Phase 2B): stages 32–38 — U7 and U8, each with a Words
// stage, a question-form Pattern stage, and a word-practice stage ('Luyện từ' until 3B wires the reading texts), closed by the
// block review (words + both pattern banks + short vowels a/e).
import type { EnglishUnit } from '../../english-types';
import { lookUnit } from './look-unit-helpers';
import { LOOK_U7_WORDS, LOOK_U8_WORDS } from './look-word-bank-u5-u8';

/** Stages 32–38, in stage order. */
export const LOOK_UNITS_BLOCK_4: readonly EnglishUnit[] = [
  lookUnit(32, 'U7 Từ mới', ['en-look-u7-words'], LOOK_U7_WORDS, {
    kind: 'unit',
    block: 'look-4',
  }),
  lookUnit(33, 'U7 Câu hỏi', ['en-look-u7-pattern-questions'], LOOK_U7_WORDS, {
    block: 'look-4',
  }),
  lookUnit(34, 'U7 Luyện từ', ['en-look-u7-words'], LOOK_U7_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-4',
  }),
  lookUnit(35, 'U8 Từ mới', ['en-look-u8-words'], LOOK_U8_WORDS, {
    kind: 'unit',
    block: 'look-4',
  }),
  lookUnit(36, 'U8 Câu hỏi', ['en-look-u8-pattern-questions'], LOOK_U8_WORDS, {
    block: 'look-4',
  }),
  lookUnit(37, 'U8 Luyện từ', ['en-look-u8-words'], LOOK_U8_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-4',
  }),
  lookUnit(
    38,
    'Ôn tập 4',
    [
      'en-look-u7-words',
      'en-look-u7-pattern',
      'en-look-u7-pattern-questions',
      'en-look-u8-words',
      'en-look-u8-pattern',
      'en-look-u8-pattern-questions',
      'en-look-phonics-short-vowels',
    ],
    [...LOOK_U7_WORDS, ...LOOK_U8_WORDS],
    { kind: 'review', rounds: 10, block: 'look-4' },
  ),
];
