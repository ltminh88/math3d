// When a stage of grade-1 maths is open. Counting may bore a child who already knows it, so the
// first stage of every block is open from the start; inside a block one star opens the next. A stage
// with a star of its own stays open, also when the one before it comes into the game only later.
import { grade1StageReady } from './grade1-readiness';
import { blockOfStage } from './grade1-stages';

/** The last ready stage before this one in its block; null when it is the first one to play there. */
export function stageBefore(
  stage: number,
  ready: (stage: number) => boolean = grade1StageReady,
  blockFrom?: number,
): number | null {
  const from = blockFrom ?? blockOfStage(stage)?.from ?? stage;
  for (let before = stage - 1; before >= from; before--) if (ready(before)) return before;
  return null;
}

export function grade1StageOpen(
  stage: number,
  /** Best stars per stage; index 0 is stage 1. */
  stageStars: readonly number[],
  ready: (stage: number) => boolean = grade1StageReady,
  blockFrom?: number,
): boolean {
  const hasStar = (played: number): boolean => (stageStars[played - 1] ?? 0) >= 1;
  if (!ready(stage)) return false;
  const before = stageBefore(stage, ready, blockFrom);
  return before === null || hasStar(before) || hasStar(stage);
}
