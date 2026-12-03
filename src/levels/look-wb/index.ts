// LOOK workbook level "Vở bài tập LOOK": a second gate on the Look islet. It reuses the Look
// scene pieces on its own book (`look-wb`). Every stage is legacy (no in-run review: a
// scripted stage plays its script), and `stagePrereq` opens each stage from LOOK progress.

import { tl } from '../shared/level-host-strings';
import type { LevelDefinition } from '../shared/level-types';
import { LOOK_WB_PREREQ, LOOK_WB_STAGES, lookWbStagePrereq } from './look-wb-stage-plan';

const lookWbLevel: LevelDefinition = {
  id: 'look-wb',
  regionId: 'look',
  // English, not tables, drives the workbook; `tables` is required, so it holds [2] like Look.
  tables: [2],
  rounds: 8,
  stages: LOOK_WB_STAGES,
  legacyStages: LOOK_WB_STAGES,
  stagePrereq: lookWbStagePrereq,
  stageLockedHint: (stage) => tl('mapStageLookHint', { n: LOOK_WB_PREREQ[stage - 1] ?? 0 }),
  requires: 'bridge',
  load: () => import('./look-wb-scene'),
};

export default lookWbLevel;
