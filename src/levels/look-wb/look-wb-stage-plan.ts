// Stage plan for the LOOK workbook (pure): the count, block starts and unlock table the main
// chunk needs (level definition, gate, map). A workbook stage does not open after the stage
// before it: it opens once the LOOK stage that closes the same unit has 2 stars.
import type { StageLevels } from '../shared/level-stages';

/** Starter, U1–U12 with a review after each pair, Starters 1–2. */
export const LOOK_WB_STAGES = 21;

/** First stage of each block: Starter, six two-unit blocks with their review, Starters. */
export const LOOK_WB_BLOCK_STARTS: readonly number[] = [1, 2, 5, 8, 11, 14, 17, 20];

/** The LOOK stage each workbook stage waits on (index 0 is workbook stage 1). */
export const LOOK_WB_PREREQ: readonly number[] = [
  10, 13, 16, 17, 20, 23, 24, 27, 30, 31, 34, 37, 38, 41, 44, 45, 48, 51, 52, 52, 52,
];

/** Stars the LOOK stage needs before its workbook stage opens. */
export const LOOK_WB_PREREQ_STARS = 2;

/** Whether workbook `stage` is open by its LOOK stage (a starred stage is open anyway). */
export function lookWbStagePrereq(stage: number, levels: StageLevels): boolean {
  const lookStage = LOOK_WB_PREREQ[stage - 1];
  if (lookStage === undefined) return false;
  return (levels.look?.stageStars[lookStage - 1] ?? 0) >= LOOK_WB_PREREQ_STARS;
}
