// Grade-1 maths: the stages a grade-1 child opens from their own page. It has no gate on the big
// map, so this file is not called index.ts: the registry takes every index.ts for a gate's level.
import { grade1StageOpen } from '../../grade1/grade1-stage-rule';
import { GRADE1_STAGES } from '../../grade1/grade1-stages';
import { GRADE1_MATHS_LEVEL } from '../../learning/grade1-maths-access';
import { tl } from '../shared/level-host-strings';
import type { PlayableLevel } from '../shared/level-types';

/** Questions in one run. */
export const MATH1_ROUNDS = 8;

const math1Level: PlayableLevel = {
  id: GRADE1_MATHS_LEVEL,
  // Skills, not multiplication tables, drive it.
  tables: [],
  rounds: MATH1_ROUNDS,
  stages: GRADE1_STAGES.length,
  stagePrereq: (stage, levels) =>
    grade1StageOpen(stage, levels[GRADE1_MATHS_LEVEL]?.stageStars ?? []),
  stageLockedHint: (stage) => tl('homeStageLockedHint', { n: stage - 1 }),
  load: () => import('./math1-scene'),
};

export default math1Level;
