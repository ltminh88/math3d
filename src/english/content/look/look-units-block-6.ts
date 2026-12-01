// Look block 6 (Phase 2B): stages 46–52 — U11 and U12, each with a Words
// stage, a question-form Pattern stage, and a word-practice stage ('Luyện từ' until 3B wires the reading texts), closed by the
// block review (words + both pattern banks + all short vowels).
import type { EnglishUnit } from '../../english-types';
import { lookUnit } from './look-unit-helpers';
import { LOOK_U11_WORDS, LOOK_U12_WORDS } from './look-word-bank-u9-u12';

/** Stages 46–52, in stage order. */
export const LOOK_UNITS_BLOCK_6: readonly EnglishUnit[] = [
  lookUnit(46, 'U11 Từ mới', ['en-look-u11-words'], LOOK_U11_WORDS, {
    kind: 'unit',
    block: 'look-6',
  }),
  lookUnit(47, 'U11 Câu hỏi', ['en-look-u11-pattern-questions'], LOOK_U11_WORDS, {
    block: 'look-6',
  }),
  lookUnit(48, 'U11 Luyện từ', ['en-look-u11-words'], LOOK_U11_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-6',
  }),
  lookUnit(49, 'U12 Từ mới', ['en-look-u12-words'], LOOK_U12_WORDS, {
    kind: 'unit',
    block: 'look-6',
  }),
  lookUnit(50, 'U12 Câu hỏi', ['en-look-u12-pattern-questions'], LOOK_U12_WORDS, {
    block: 'look-6',
  }),
  lookUnit(51, 'U12 Luyện từ', ['en-look-u12-words'], LOOK_U12_WORDS, {
    kind: 'reading',
    rounds: 6,
    block: 'look-6',
  }),
  lookUnit(
    52,
    'Ôn tập 6',
    [
      'en-look-u11-words',
      'en-look-u11-pattern',
      'en-look-u11-pattern-questions',
      'en-look-u12-words',
      'en-look-u12-pattern',
      'en-look-u12-pattern-questions',
      'en-look-phonics-short-vowels',
    ],
    [...LOOK_U11_WORDS, ...LOOK_U12_WORDS],
    { kind: 'review', rounds: 10, block: 'look-6' },
  ),
];
