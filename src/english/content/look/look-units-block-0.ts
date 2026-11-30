// Look block 0 (Phase 2B): the Starter append — the Starter words stage
// (the three Starter word skills again, as their own stage) and the
// "How are you?" pattern stage (the Starter answer bank).
import type { EnglishUnit } from '../../english-types';
import { lookUnit } from './look-unit-helpers';
import { LOOK_STARTER_FEELINGS, LOOK_STARTER_WORDS } from './look-word-bank-starter';

/** Stages 9–10, in stage order. */
export const LOOK_UNITS_BLOCK_0: readonly EnglishUnit[] = [
  lookUnit(
    9,
    'Starter Từ mới',
    ['en-look-starter-numbers', 'en-look-starter-colors', 'en-look-starter-greetings'],
    LOOK_STARTER_WORDS,
    { kind: 'unit', block: 'look-0' },
  ),
  lookUnit(10, 'Starter Câu hỏi', ['en-look-starter-pattern'], LOOK_STARTER_FEELINGS, {
    block: 'look-0',
  }),
];
