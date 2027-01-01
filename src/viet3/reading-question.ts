// One question about a text, as the card shows it: what is asked, then three answers to choose
// from. The text is no part of the card: it stays beside it while its four questions come and go.
import { type Grade1Item, NO_PROMPT } from '../grade1/grade1-item';
import { type Rng, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption, ReasoningItem } from '../reasoning/reasoning-types';
import type { ReadingQuestion, ReadingText } from './reading-text';
import { viet3SkillId } from './viet3-stages';

export type ReadingItem = Grade1Item & {
  readonly text: ReadingText;
  /** The sentences that tell it, counted from 1: the second hint marks them. */
  readonly told: ReadingQuestion['told'];
  /** The text is still to be read: the first question a run asks about it. */
  readonly opensText?: boolean;
};

export const isReadingItem = (item: ReasoningItem): item is ReadingItem => 'told' in item;

export function readingItem(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  text: ReadingText,
  { ask, right, wrong, told }: ReadingQuestion,
): ReadingItem {
  const answer = (words: string, correct: boolean): ChoiceOption => ({
    id: words,
    label: { key: 'readingAnswer', params: { words } },
    correct,
  });
  return {
    skillId: viet3SkillId(stage),
    tier,
    // Two texts may ask the same thing in the same words: the title tells them apart.
    story: { key: 'readingAsk', params: { ask, title: text.title } },
    steps: [
      {
        kind: 'choice',
        prompt: NO_PROMPT,
        options: shuffle(rng, [answer(right, true), ...wrong.map((words) => answer(words, false))]),
      },
    ],
    work: [],
    hints: [[{ key: 'hintReadMarked' }, { key: 'hintReadCompare' }]],
    text,
    told,
  };
}
