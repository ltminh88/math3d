// Extra-book units: 57 stages in book order — the Starter, U1–U12 in four sections each, a
// review after U2/U6/U10, Reading Extra after U4/U8/U12 and the Bonus — built from the stage
// table. Each plays a fixed round script of existing kinds (look-ex-stage-scripts.ts). A unit's
// `words` are every LOOK word its stage has taught, so a generator that reads them never shows
// a word before its lesson; a words skill still serves only its own unit's words. The skills
// are the ones its script records under.
import type { EnglishSkillId, EnglishUnit } from '../../english-types';
import { lookExKnownWordList } from './look-ex-known-words';
import { lookExStageScript } from './look-ex-stage-scripts';
import {
  LOOK_EX_READY_STAGES,
  LOOK_EX_STAGE_TABLE,
  type LookExStageRow,
} from './look-ex-stage-table';

function exUnit(row: LookExStageRow): EnglishUnit {
  const script = lookExStageScript(row);
  const skillIds: EnglishSkillId[] = [...new Set(script.map((slot) => slot.skillId))];
  return {
    id: `look-ex-unit-${row.stage}`,
    stage: row.stage,
    title: row.title,
    skillIds,
    words: lookExKnownWordList(row.stage),
    items: [],
    kind: row.kind === 'lesson' || row.kind === 'starter' ? 'unit' : 'review',
    rounds: row.rounds,
    block: `look-ex-${row.block}`,
    script,
    ...(LOOK_EX_READY_STAGES.includes(row.stage) ? { ready: true as const } : {}),
  };
}

/** The 57 extra-book stage units, in stage order. */
export const LOOK_EX_UNITS: readonly EnglishUnit[] = LOOK_EX_STAGE_TABLE.map(exUnit);

/** The extra-book unit for a stage (1–57); throws for any other stage. */
export function lookExUnitForStage(stage: number): EnglishUnit {
  const found = LOOK_EX_UNITS.find((u) => u.stage === stage);
  if (!found) throw new Error(`look-ex unitForStage: no unit for stage ${stage}`);
  return found;
}
