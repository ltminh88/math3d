// Choose the right way to write a proper name (stage 20): the sentence stands in the
// story with a blank where the name was, and the buttons are the name and its two
// spellings missing a capital. The name keeps its capitals everywhere, the settled
// sentence included. The sentence table comes in as a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { ThemeSentence } from './theme-sentence';
import { choiceStep, wordOption } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { pick } from './viet-pick';
import { printedSentence, sentenceText, sentenceWith } from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

export function properName(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly ThemeSentence[],
): VietItem {
  if (!table.length) throw new Error('viet proper-name: empty name table');
  const sentence = pick(rng, table);
  const buttons = [sentence.asked, ...sentence.wrong];
  return makeVietItem(
    stage,
    tier,
    'proper-name',
    sentenceText(sentence),
    {
      key: 'properName',
      params: { blank: sentenceWith(sentence, '___'), words: buttons.join(', ') },
    },
    choiceStep(
      rng,
      wordOption(sentence.asked, true),
      sentence.wrong.map((word) => wordOption(word, false)),
      printedSentence(sentence),
    ),
    [hint('hintProperName'), hint('hintProperNameLetters')],
  );
}
