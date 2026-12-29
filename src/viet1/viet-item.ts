// One grade-1 Vietnamese question: a reasoning item like every other in the game, with the
// kind of question it is, the word it asks about, and what the child sees or hears beside it.
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef, ReasoningItem } from '../reasoning/reasoning-types';

export type VietKind =
  | 'picture-word'
  | 'picture-word-tone'
  | 'word-picture'
  | 'build'
  | 'split'
  | 'fill-initial'
  | 'listen-picture'
  | 'fix-spelling'
  | 'find-initial'
  | 'find-rhyme'
  | 'find-tone'
  | 'true-false'
  | 'order';

export interface VietItem extends ReasoningItem {
  readonly kind: VietKind;
  /** The word the question asks about, as written; never read aloud to the child. */
  readonly word: string;
  /** The picture standing with the question, when it has one. */
  readonly picture?: string;
  /** The word the speaker reads, for a listening question. */
  readonly spoken?: string;
  /** The question cannot be answered without a voice. */
  readonly needsVoice?: boolean;
  /** Two hints: where to look, then how to go about it. Neither names the answer. */
  readonly hints: readonly [PromptRef, PromptRef];
}

export const vietSkillId = (stage: number): string => `viet1-stage${stage}`;

export function makeVietItem(
  stage: number,
  tier: SkillTier,
  kind: VietKind,
  word: string,
  story: PromptRef,
  steps: VietItem['steps'],
  hints: VietItem['hints'],
  extra: { picture?: string; spoken?: string; needsVoice?: boolean } = {},
): VietItem {
  return {
    skillId: vietSkillId(stage),
    tier,
    kind,
    word,
    story,
    steps,
    work: [],
    hints,
    ...extra,
  };
}
