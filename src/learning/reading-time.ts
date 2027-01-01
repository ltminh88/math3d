// The time to read a question before its answer counts as slow, and before the quiet begins after
// which the hint offers itself. Vietnamese questions are to be read; a maths question has none.
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { ReasoningItem } from '../reasoning/reasoning-types';
import { viet3StepReadingMs } from '../viet3/viet3-reading-time';
import { isViet3Skill } from '../viet3/viet3-skill-entries';
import { vietStepReadingMs } from './viet1-reading-time';

/** What is new to read when a step opens; at the first one all that stands above it too. */
export const stepReadingMs = (item: ReasoningItem, stepIndex: number): number =>
  isViet3Skill(item.skillId)
    ? viet3StepReadingMs(item, stepIndex)
    : vietStepReadingMs(item, stepIndex);

export const readingMs = (item: ReasoningItem): number =>
  playableSteps(item).reduce((ms, _, index) => ms + stepReadingMs(item, index), 0);
