// English books (two-modes Phase 1): one descriptor per book, so the engine
// reads its stages, rounds, skills, units and pack key from the book instead
// of CEC literals. CEC becomes book `cec`, no behaviour change — the
// descriptor mirrors today's constants (see the test). Look 1 (Phase 4) reads
// its real units from `content/look/look-units.ts`.

import { LOOK_UNITS, lookUnitForStage } from './content/look/look-units';
import { LOOK_EX_UNITS, lookExUnitForStage } from './content/look-ex/look-ex-units';
import { LOOK_WB_UNITS, lookWbUnitForStage } from './content/look-wb/look-wb-units';
import { ENGLISH_UNITS, unitForStage } from './content/units';
import { ENGLISH_SKILL_IDS } from './english-skill-entries';
import type { EnglishBookId, EnglishSkillId, EnglishUnit } from './english-types';
import { LOOK_EX_SKILL_IDS, LOOK_SKILL_IDS, LOOK_WB_SKILL_IDS } from './look-skill-ids';

/**
 * One English book: the id the pack contract and storage use, the level that
 * hosts it, how many stages/rounds a run has, the stage names the level
 * shows, the skills the run may drill, how a stage finds its unit, the
 * IndexedDB key the pack lives under, and the spelling the speaker uses.
 */
export interface EnglishBook {
  readonly id: EnglishBookId;
  readonly levelId: 'island' | 'look' | 'look-wb' | 'look-ex';
  readonly stages: number;
  readonly rounds: number;
  /** Rounds in one run of this stage (a unit may override the book's 8). */
  readonly roundsFor: (stage: number) => number;
  readonly stageNames: readonly string[];
  readonly skillIds: readonly EnglishSkillId[];
  readonly unitForStage: (stage: number) => EnglishUnit;
  readonly packKey: string;
  readonly spelling: 'en-GB' | 'en-US';
}

/**
 * CEC stage names, derived from the unit table ('A–D', …, 'A–Z' review) — never
 * hard-listed, so an appended stage shows its own title without a code change.
 */
const CEC_STAGE_NAMES: readonly string[] = Object.freeze(ENGLISH_UNITS.map((u) => u.title));

/** Look 1 stage names, derived from the unit table ('Starter', 'U1–2', …, 'Review'). */
const LOOK_STAGE_NAMES: readonly string[] = Object.freeze(LOOK_UNITS.map((u) => u.title));

/** LOOK workbook stage names ('Starter', 'U1', 'U2', 'Ôn tập 1', …, 'Starters 2'). */
const LOOK_WB_STAGE_NAMES: readonly string[] = Object.freeze(LOOK_WB_UNITS.map((u) => u.title));

/** Extra-book stage names ('Starter · 1&2', 'U1 · 1&2', …, 'Bonus School Trip'). */
const LOOK_EX_STAGE_NAMES: readonly string[] = Object.freeze(LOOK_EX_UNITS.map((u) => u.title));

/**
 * Whether a book has any playable words. A stage with no unit yet (the
 * lookup throws) counts as wordless; a book is ready as soon as any stage
 * has at least one word. The Look gate reads this: an empty book shows
 * "Sắp ra mắt" and opens by itself when Phase 4 fills it.
 */
export function englishBookHasWords(book: EnglishBook): boolean {
  for (let stage = 1; stage <= book.stages; stage++) {
    try {
      if (book.unitForStage(stage).words.length > 0) return true;
    } catch {
      // No unit for this stage yet: no words there.
    }
  }
  return false;
}

/** The books, by id. CEC keeps the `'current'` pack key (back-compat with already-unlocked devices). */
export const ENGLISH_BOOKS: Readonly<Record<EnglishBookId, EnglishBook>> = Object.freeze({
  cec: Object.freeze({
    id: 'cec',
    levelId: 'island',
    stages: ENGLISH_UNITS.length,
    rounds: 8,
    roundsFor: (stage: number) => unitForStage(stage).rounds ?? 8,
    stageNames: CEC_STAGE_NAMES,
    skillIds: ENGLISH_SKILL_IDS,
    unitForStage,
    packKey: 'current',
    // The speaker reads with an en-US voice (english-speaker.ts).
    spelling: 'en-US',
  }),
  look: Object.freeze({
    id: 'look',
    levelId: 'look',
    stages: LOOK_UNITS.length,
    rounds: 8,
    roundsFor: (stage: number) => lookUnitForStage(stage).rounds ?? 8,
    stageNames: LOOK_STAGE_NAMES,
    skillIds: LOOK_SKILL_IDS,
    unitForStage: lookUnitForStage,
    packKey: 'look',
    // Look 1 uses American spelling (Phase 4, Q2: color, favorite, mom …).
    spelling: 'en-US',
  }),
  'look-wb': Object.freeze({
    id: 'look-wb',
    levelId: 'look-wb',
    stages: LOOK_WB_UNITS.length,
    rounds: 8,
    roundsFor: (stage: number) => lookWbUnitForStage(stage).rounds ?? 8,
    stageNames: LOOK_WB_STAGE_NAMES,
    skillIds: LOOK_WB_SKILL_IDS,
    unitForStage: lookWbUnitForStage,
    packKey: 'look-wb',
    spelling: 'en-US',
  }),
  'look-ex': Object.freeze({
    id: 'look-ex',
    levelId: 'look-ex',
    stages: LOOK_EX_UNITS.length,
    rounds: 10,
    roundsFor: (stage: number) => lookExUnitForStage(stage).rounds ?? 10,
    stageNames: LOOK_EX_STAGE_NAMES,
    skillIds: LOOK_EX_SKILL_IDS,
    unitForStage: lookExUnitForStage,
    packKey: 'look-ex',
    spelling: 'en-US',
  }),
});
