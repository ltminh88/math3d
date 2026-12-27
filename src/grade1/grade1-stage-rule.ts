// When a stage of grade-1 maths is open. Counting may bore a child who already knows it, so the
// first stage of every block is open from the start; inside a block one star opens the next.
import { grade1StageReady } from './grade1-readiness';
import { blockOfStage } from './grade1-stages';

export function grade1StageOpen(
  stage: number,
  /** Best stars per stage; index 0 is stage 1. */
  stageStars: readonly number[],
  ready: (stage: number) => boolean = grade1StageReady,
): boolean {
  if (!ready(stage)) return false;
  return blockOfStage(stage)?.from === stage || (stageStars[stage - 2] ?? 0) >= 1;
}
