// One grade-1 Vietnamese question: a grade-1 item like every other in the game, with the
// kind of question it is and the word it asks about. Its picture, when it has one, is its
// scene, so the picture stands in the question's fingerprint; its hints are one pair
// (where to look, then how to go about it) for each step.
import type { Grade1Item, Grade1StepHints } from '../grade1/grade1-item';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';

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
  | 'order'
  | 'match'
  | 'listen-word'
  | 'fill-rhyme'
  | 'order-word'
  | 'fill-last'
  | 'fix-final'
  | 'fill-word'
  | 'match-sentence'
  | 'listen-sentence'
  | 'fix-sentence'
  | 'sentence-picture'
  | 'sentence-true-false'
  | 'picture-sentence'
  | 'match-halves'
  | 'right-deed'
  | 'deed-true-false'
  | 'passage-picture'
  | 'passage-question'
  | 'passage-idea'
  | 'passage-true-false'
  | 'passage-events'
  | 'find-in-sentence'
  | 'match-job'
  | 'proper-name'
  | 'passage-pair'
  | 'find-in-passage'
  | 'passage-gap'
  | 'passage-about'
  | 'passage-ending';

export type VietItem = Grade1Item & {
  readonly kind: VietKind;
  /** The word the question asks about, as written; never read aloud to the child. */
  readonly word: string;
  /** The word the speaker reads, for a listening question. */
  readonly spoken?: string;
  /** The question cannot be answered without a voice. */
  readonly needsVoice?: boolean;
};

export const vietSkillId = (stage: number): string => `viet1-stage${stage}`;

/** The two hints of the question's one step, as the pair a grade-1 item carries. */
export type VietHints = Grade1StepHints;

export function makeVietItem(
  stage: number,
  tier: SkillTier,
  kind: VietKind,
  word: string,
  story: PromptRef,
  steps: VietItem['steps'],
  hints: VietHints | readonly VietHints[],
  extra: {
    pictures?: readonly string[];
    spoken?: string;
    needsVoice?: boolean;
    asks?: readonly string[];
  } = {},
): VietItem {
  const { pictures, asks, ...rest } = extra;
  const pairs = (Array.isArray(hints[0]) ? hints : [hints]) as readonly VietHints[];
  return {
    skillId: vietSkillId(stage),
    tier,
    kind,
    word,
    story,
    steps,
    work: [],
    hints: pairs,
    // A run asks one word once, and the kinds take turns: the run planner of grade-1
    // maths already reads these two fields that way.
    numbers: word,
    asks: asks ?? [kind],
    ...(pictures?.length ? { scene: { kind: 'g1-word-picture' as const, pictures } } : {}),
    ...rest,
  };
}
