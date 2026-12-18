// Extra-book level "Sách Extra LOOK": a third gate on the Look islet, beside the workbook
// gate. It reuses the Look scene pieces on its own book (`look-ex`). Every stage is legacy (no
// in-run review: a scripted stage plays its script). A stage opens only when its unit is ready
// content and the LOOK stage that closes the same unit has 2 stars; an unready stage reads
// "Sắp ra mắt".
import { tl } from '../shared/level-host-strings';
import type { LevelDefinition } from '../shared/level-types';
import { lookExStageReady } from './look-ex-readiness';
import { LOOK_EX_PREREQ, LOOK_EX_STAGES, lookExStagePrereq } from './look-ex-stage-plan';

const lookExLevel: LevelDefinition = {
  id: 'look-ex',
  regionId: 'look',
  // English, not tables, drives the extra book; `tables` is required, so it holds [2] like Look.
  tables: [2],
  rounds: 10,
  stages: LOOK_EX_STAGES,
  legacyStages: LOOK_EX_STAGES,
  stagePrereq: (stage, levels) => lookExStageReady(stage) && lookExStagePrereq(stage, levels),
  stageLockedHint: (stage) =>
    lookExStageReady(stage)
      ? tl('mapStageLookHint', { n: LOOK_EX_PREREQ[stage - 1] ?? 0 })
      : tl('comingSoon'),
  requires: 'bridge',
  load: () => import('./look-ex-scene'),
};

export default lookExLevel;
