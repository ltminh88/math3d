// Grade-3 Vietnamese: the stages the older child opens from the page of subjects. No gate on the
// big map.
import { grade1StageOpen, stageBefore } from '../../grade1/grade1-stage-rule';
import { VIET3_LEVEL } from '../../viet3/viet3-access';
import { viet3StageReady } from '../../viet3/viet3-readiness';
import { VIET3_BLOCKS, VIET3_STAGES } from '../../viet3/viet3-stages';
import { tl } from '../shared/level-host-strings';
import type { PlayableLevel } from '../shared/level-types';

/** Questions in one run. */
export const VIET3_ROUNDS = 8;

const blockFrom = (stage: number): number =>
  VIET3_BLOCKS.find(({ from, to }) => stage >= from && stage <= to)?.from ?? stage;

const viet3Level: PlayableLevel = {
  id: VIET3_LEVEL,
  tables: [],
  rounds: VIET3_ROUNDS,
  stages: VIET3_STAGES.length,
  // The rule of the grade-1 subjects: every block is open at its first stage, a star opens the next.
  stagePrereq: (stage, levels) =>
    grade1StageOpen(
      stage,
      levels[VIET3_LEVEL]?.stageStars ?? [],
      viet3StageReady,
      blockFrom(stage),
    ),
  stageLockedHint: (stage) =>
    tl('homeStageLockedHint', {
      n: stageBefore(stage, viet3StageReady, blockFrom(stage)) ?? stage - 1,
    }),
  load: () => import('./viet3-scene'),
};

export default viet3Level;
