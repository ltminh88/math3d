// Fill the missing word of a short sentence (stages 9–12): the two pictures stand on the
// card, the sentence stands in the story with a blank where the asked card was, and the
// buttons are the asked word and its two wrong words. The sentence table is a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { ShortSentence } from './short-sentence';
import { choiceStep, wordOption } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { pickSentence, printedSentence, sentenceText, sentenceWith } from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

export function fillWord(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly ShortSentence[],
): VietItem {
  const sentence = pickSentence(rng, table);
  const buttons = [sentence.asked, ...sentence.wrong];
  return makeVietItem(
    stage,
    tier,
    'fill-word',
    sentenceText(sentence),
    {
      key: 'fillWord',
      params: { blank: sentenceWith(sentence, '___'), words: buttons.join(', ') },
    },
    choiceStep(
      rng,
      wordOption(sentence.asked, true),
      sentence.wrong.map((word) => wordOption(word, false)),
      printedSentence(sentence),
    ),
    [hint('hintFillWord'), hint('hintFillWordTry')],
    { pictures: sentence.pictures },
  );
}
