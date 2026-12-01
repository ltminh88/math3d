// Stage units (Phase 2A + 1B-units): the 49 island stages, each with its own
// word pool and skill pool. Stages 1–7 teach one letter block plus two topics
// and one pattern (stage 1 keeps the Phase 0 seed skills); stage 8 reviews
// A–Z with the whole bank and all 52 skills. Stages 9–49 (1B-units) append
// one stage per CEC unit — a recog unit, four single-letter units and a
// vocab review per block, then the two A–Z alphabet-order reviews — each
// with 10 rounds (the plan's validated '10 rounds, 2 of them review'). The
// "+R" review in the plan is realised by the topic words: they reach back
// into earlier blocks, so earlier words reappear in listen and match items.
// A unit's `items` stays empty — the generator builds items from the unit's
// words and the pattern banks.

import { ENGLISH_SKILL_IDS } from '../english-skill-entries';
import type { EnglishSkillId, EnglishUnit } from '../english-types';
import { cecUnit, topicWords } from './cec-unit-helpers';
import { CEC_UNITS_BLOCK_1 } from './cec-units-block-1';
import { CEC_UNITS_BLOCK_2 } from './cec-units-block-2';
import { CEC_UNITS_BLOCK_3 } from './cec-units-block-3';
import { CEC_UNITS_BLOCK_4 } from './cec-units-block-4';
import { CEC_UNITS_BLOCK_5 } from './cec-units-block-5';
import { CEC_UNITS_BLOCK_6 } from './cec-units-block-6';
import { CEC_UNITS_BLOCK_7 } from './cec-units-block-7';
import { ENGLISH_WORD_BANK } from './word-bank';
import { WORD_BANK_A_D } from './word-bank-a-d';
import { WORD_BANK_E_H } from './word-bank-e-h';
import { WORD_BANK_I_L } from './word-bank-i-l';
import { WORD_BANK_M_P } from './word-bank-m-p';
import { WORD_BANK_Q_T } from './word-bank-q-t';
import { WORD_BANK_U_X } from './word-bank-u-x';
import { WORD_BANK_Y_Z } from './word-bank-y-z';

/** The 49 stage units, in stage order: stages 1–8, then the 7 CEC blocks. */
export const ENGLISH_UNITS: readonly EnglishUnit[] = [
  cecUnit(
    1,
    'A–D',
    ['en-letters-a-d', 'en-sounds-a-d', 'en-words-a-d', 'en-pattern-this-is', 'en-pattern-i-like'],
    WORD_BANK_A_D,
  ),
  cecUnit(
    2,
    'E–H',
    [
      'en-letters-e-h',
      'en-sounds-e-h',
      'en-words-e-h',
      'en-topic-animals',
      'en-topic-food',
      'en-pattern-i-have',
    ],
    [...WORD_BANK_E_H, ...topicWords('animals', 'food')],
  ),
  cecUnit(
    3,
    'I–L',
    [
      'en-letters-i-l',
      'en-sounds-i-l',
      'en-words-i-l',
      'en-topic-body',
      'en-topic-school',
      'en-pattern-i-can',
    ],
    [...WORD_BANK_I_L, ...topicWords('body', 'school')],
  ),
  cecUnit(
    4,
    'M–P',
    [
      'en-letters-m-p',
      'en-sounds-m-p',
      'en-words-m-p',
      'en-topic-clothes',
      'en-topic-home',
      'en-pattern-i-see',
    ],
    [...WORD_BANK_M_P, ...topicWords('clothes', 'home')],
  ),
  cecUnit(
    5,
    'Q–T',
    [
      'en-letters-q-t',
      'en-sounds-q-t',
      'en-words-q-t',
      'en-topic-weather',
      'en-topic-actions',
      'en-pattern-what-is',
    ],
    [...WORD_BANK_Q_T, ...topicWords('weather', 'actions')],
  ),
  cecUnit(
    6,
    'U–X',
    [
      'en-letters-u-x',
      'en-sounds-u-x',
      'en-words-u-x',
      'en-topic-toys',
      'en-topic-transport',
      'en-pattern-my-favourite',
    ],
    [...WORD_BANK_U_X, ...topicWords('toys', 'transport')],
  ),
  cecUnit(
    7,
    'Y–Z',
    ['en-letters-y-z', 'en-sounds-y-z', 'en-words-y-z', 'en-topic-colors', 'en-topic-family'],
    [...WORD_BANK_Y_Z, ...topicWords('colors', 'family')],
  ),
  cecUnit(8, 'A–Z', ENGLISH_SKILL_IDS, ENGLISH_WORD_BANK, { kind: 'review' }),
  ...CEC_UNITS_BLOCK_1,
  ...CEC_UNITS_BLOCK_2,
  ...CEC_UNITS_BLOCK_3,
  ...CEC_UNITS_BLOCK_4,
  ...CEC_UNITS_BLOCK_5,
  ...CEC_UNITS_BLOCK_6,
  ...CEC_UNITS_BLOCK_7,
];

/** The unit for a stage (1–49); throws for any other stage. */
export function unitForStage(stage: number): EnglishUnit {
  const found = ENGLISH_UNITS.find((u) => u.stage === stage);
  if (!found) throw new Error(`unitForStage: no unit for stage ${stage}`);
  return found;
}

/**
 * The earliest unit that teaches a skill — its home stage (stage 8 reviews
 * every skill, so this always finds one). Daily practice uses it to build one
 * item for a learned skill without knowing which stage taught it.
 */
export function unitForSkill(skillId: EnglishSkillId): EnglishUnit {
  return ENGLISH_UNITS.find((u) => u.skillIds.includes(skillId)) ?? unitForStage(8);
}
