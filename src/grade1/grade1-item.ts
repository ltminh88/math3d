// A question of grade-1 maths: a practice item like every other, with its hints beside it. A child
// of six meets one picture and one short sentence, so the whole question stands in `story` and a
// question of one step leaves its step's prompt empty (`NO_PROMPT`).
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { Grade1Scene } from './pictures/grade1-scenes';

/** Second and third hint of one step: where to look, then how to go about it. Never the answer. */
export type Grade1StepHints = readonly [look: PromptRef, plan: PromptRef];

export type Grade1Item = Omit<PracticeItem, 'scene'> & {
  readonly scene?: Grade1Scene;
  /** One pair for each playable step, in step order. */
  readonly hints: readonly Grade1StepHints[];
};

/** Pure and deterministic for a seeded `rng`, like every generator of the game. */
export type Grade1Generator = (rng: Rng, tier: SkillTier) => Grade1Item;

/** The prompt of a question's only step: the question itself is the story. */
export const NO_PROMPT: PromptRef = { key: '' };
