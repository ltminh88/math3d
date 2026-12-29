// A question of grade-1 maths: a practice item like every other, with its hints beside it. A child
// of six meets one picture and one short sentence, so the whole question stands in `story` and a
// question of one step leaves its step's prompt empty (`NO_PROMPT`).
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import type { PromptRef, ReasoningItem } from '../reasoning/reasoning-types';
import type { Grade1Scene } from './pictures/grade1-scenes';

/** Second and third hint of one step: where to look, then how to go about it. Never the answer. */
export type Grade1StepHints = readonly [look: PromptRef, plan: PromptRef];

export type Grade1Item = Omit<PracticeItem, 'scene'> & {
  readonly scene?: Grade1Scene;
  /** A picture that waits for the second hint; its room is kept from the start. */
  readonly hintScene?: Grade1Scene;
  /** One pair for each playable step, in step order. */
  readonly hints: readonly Grade1StepHints[];
  /** The sum it is about, whichever number is missing: "3+4". Such sums are remembered one by one. */
  readonly sum?: string;
  /** The numbers its picture shows, whatever the things are: "7−2". A run asks them once. */
  readonly numbers?: string;
  /** What it asks about, where a stage has a few such things to go round: a run lets them take turns. */
  readonly asks?: readonly string[];
  /** Worth meeting now and then, not more: a run asks one of these. */
  readonly rare?: boolean;
};

/** Undefined for a question that is about no sum to know by heart. */
export const sumAsked = (item: ReasoningItem): string | undefined =>
  (item as Partial<Grade1Item>).sum;

/** Pure and deterministic for a seeded `rng`, like every generator of the game. */
export type Grade1Generator = (rng: Rng, tier: SkillTier) => Grade1Item;

/** The prompt of a question's only step: the question itself is the story. */
export const NO_PROMPT: PromptRef = { key: '' };
