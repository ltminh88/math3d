// Grade-1 Vietnamese: the stages a grade-1 child opens from their own page,
// like grade-1 maths beside it. No gate on the big map.
import { grade1StageOpen, stageBefore } from '../../grade1/grade1-stage-rule';
import { VIET1_LEVEL } from '../../learning/viet1-access';
import { vietStageReady } from '../../viet1/viet1-readiness';
import { tl } from '../shared/level-host-strings';
import type { PlayableLevel } from '../shared/level-types';
import { VIET1_BLOCKS, VIET1_STAGES } from './viet1-stages';

/** Questions in one run. */
export const VIET1_ROUNDS = 8;

const blockFrom = (stage: number): number =>
  VIET1_BLOCKS.find(({ from, to }) => stage >= from && stage <= to)?.from ?? stage;

const viet1Level: PlayableLevel = {
  id: VIET1_LEVEL,
  tables: [],
  rounds: VIET1_ROUNDS,
  stages: VIET1_STAGES.length,
  stagePrereq: (stage, levels) =>
    grade1StageOpen(stage, levels[VIET1_LEVEL]?.stageStars ?? [], vietStageReady, blockFrom(stage)),
  stageLockedHint: (stage) =>
    tl('homeStageLockedHint', {
      n: stageBefore(stage, vietStageReady, blockFrom(stage)) ?? stage - 1,
    }),
  load: () => import('./viet1-scene'),
};

export default viet1Level;
