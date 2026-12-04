// LOOK workbook units: 21 stages — Starter, U1–U12 with a review after each pair, and two
// Starters stages — built from the stage table. Each plays a fixed round script of existing kinds
// (look-wb-stage-scripts.ts). A unit's `words` are every LOOK word its stage has taught, so a
// generator that reads them never shows a word before its lesson; a words skill still serves only
// its own unit's words. The skills are the ones its script records under.
import type { EnglishSkillId, EnglishUnit } from '../../english-types';
import { lookWbKnownWordList } from './look-wb-known-words';
import { lookWbStageScript } from './look-wb-stage-scripts';
import {
  LOOK_WB_READY_STAGES,
  LOOK_WB_STAGE_TABLE,
  type LookWbStageRow,
} from './look-wb-stage-table';

function wbUnit(row: LookWbStageRow): EnglishUnit {
  const script = lookWbStageScript(row);
  const skillIds: EnglishSkillId[] = [...new Set(script.map((slot) => slot.skillId))];
  return {
    id: `look-wb-unit-${row.stage}`,
    stage: row.stage,
    title: row.title,
    skillIds,
    words: lookWbKnownWordList(row.stage),
    items: [],
    kind: row.kind === 'lesson' || row.kind === 'starter' ? 'unit' : 'review',
    rounds: script.length,
    block: `look-wb-${row.block}`,
    script,
    ...(LOOK_WB_READY_STAGES.includes(row.stage) ? { ready: true as const } : {}),
  };
}

/** The 21 workbook stage units, in stage order. */
export const LOOK_WB_UNITS: readonly EnglishUnit[] = LOOK_WB_STAGE_TABLE.map(wbUnit);

/** The workbook unit for a stage (1–21); throws for any other stage. */
export function lookWbUnitForStage(stage: number): EnglishUnit {
  const found = LOOK_WB_UNITS.find((u) => u.stage === stage);
  if (!found) throw new Error(`look-wb unitForStage: no unit for stage ${stage}`);
  return found;
}
