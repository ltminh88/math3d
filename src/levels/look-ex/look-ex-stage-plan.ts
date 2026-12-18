// Stage plan for the extra book (pure): the count, block starts and unlock table the main
// chunk needs (level definition, gate, map). A stage does not open after the stage before it:
// it opens once the LOOK stage that closes its unit has 2 stars (the Starter stages wait on
// the LOOK Starter, a review or extra stage on the last unit it covers).
import type { StageLevels } from '../shared/level-stages';

/** Starter, U1–U12 in four sections each, reviews, Reading Extra 1–3, Bonus. */
export const LOOK_EX_STAGES = 57;

/** First stage of each block: the Starter, then six two-unit blocks. */
export const LOOK_EX_BLOCK_STARTS: readonly number[] = [1, 3, 12, 21, 30, 39, 48];

/** The LOOK stage each extra-book stage waits on (index 0 is stage 1). */
export const LOOK_EX_PREREQ: readonly number[] = [
  10, 10, 13, 13, 13, 13, 16, 16, 16, 16, 16, 20, 20, 20, 20, 23, 23, 23, 23, 23, 27, 27, 27, 27,
  30, 30, 30, 30, 30, 34, 34, 34, 34, 37, 37, 37, 37, 37, 41, 41, 41, 41, 44, 44, 44, 44, 44, 48,
  48, 48, 48, 51, 51, 51, 51, 51, 51,
];

/** Stars the LOOK stage needs before its extra-book stage opens. */
export const LOOK_EX_PREREQ_STARS = 2;

/** Whether extra-book `stage` is open by its LOOK stage (a starred stage is open anyway). */
export function lookExStagePrereq(stage: number, levels: StageLevels): boolean {
  const lookStage = LOOK_EX_PREREQ[stage - 1];
  if (lookStage === undefined) return false;
  return (levels.look?.stageStars[lookStage - 1] ?? 0) >= LOOK_EX_PREREQ_STARS;
}
