// When a stage of grade-1 maths is open. Counting may bore a child who already knows it, so the
// first stage of every block is open from the start; inside a block one star opens the next.
import { grade1StageReady } from './grade1-readiness';
import { blockOfStage } from './grade1-stages';

/** The last ready stage before this one in its block; null when it is the first one to play there. */
export function stageBefore(
  stage: number,
  ready: (stage: number) => boolean = grade1StageReady,
): number | null {
  const from = blockOfStage(stage)?.from ?? stage;
  for (let before = stage - 1; before >= from; before--) if (ready(before)) return before;
  return null;
}

export function grade1StageOpen(
  stage: number,
  /** Best stars per stage; index 0 is stage 1. */
  stageStars: readonly number[],
  ready: (stage: number) => boolean = grade1StageReady,
): boolean {
  if (!ready(stage)) return false;
  const before = stageBefore(stage, ready);
  return before === null || (stageStars[before - 1] ?? 0) >= 1;
}
