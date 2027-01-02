// A grade-3 Vietnamese question that stands on its own, without a text beside it: an item like
// those of grade 1, with the kind of question it is.
import type { Grade1Item, Grade1StepHints } from '../grade1/grade1-item';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { viet3SkillId } from './viet3-stages';

export type Viet3Kind =
  | 'word-kind'
  | 'word-in-sentence'
  | 'sort-words'
  | 'odd-word'
  | 'two-in-sentence'
  | 'sentence-kind'
  | 'end-mark'
  | 'order-sentence'
  | 'which-sentence'
  | 'wrong-mark'
  | 'right-spelling'
  | 'wrong-spelling'
  | 'fill-letters'
  | 'right-sentence'
  | 'match-opposites'
  | 'opposite-of'
  | 'opposite-in-blank'
  | 'opposites-in-sentence';

export type Viet3Item = Grade1Item & { readonly kind: Viet3Kind };

export interface Viet3Question {
  readonly kind: Viet3Kind;
  /** The word or sentence it asks about: a run asks about it once. */
  readonly about: string;
  readonly story: PromptRef;
  readonly step: Viet3Item['steps'][number];
  readonly hints: Grade1StepHints;
}

export const makeViet3Item = (
  stage: number,
  tier: SkillTier,
  { kind, about, story, step, hints }: Viet3Question,
): Viet3Item => ({
  skillId: viet3SkillId(stage),
  tier,
  kind,
  story,
  steps: [step],
  work: [],
  hints: [hints],
  // The planner of a run reads both the way it does for grade 1: the kinds take turns.
  numbers: about,
  asks: [kind],
});
