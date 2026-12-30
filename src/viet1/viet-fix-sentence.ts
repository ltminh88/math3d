// Fix the wrong word of a short sentence (stage 11): the two pictures stand on the card,
// the sentence stands in the story with one of its wrong words in place of the asked card,
// and the buttons are the asked word and its two wrong words. The sentence table comes
// in as a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { ShortSentence } from './short-sentence';
import { choiceStep, wordOption } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { pick } from './viet-pick';
import { pickSentence, printedSentence, sentenceText, sentenceWith } from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

export function fixSentence(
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
    'fix-sentence',
    sentenceText(sentence),
    {
      key: 'fixSentence',
      params: {
        sentence: sentenceWith(sentence, pick(rng, sentence.wrong)),
        words: buttons.join(', '),
      },
    },
    choiceStep(
      rng,
      wordOption(sentence.asked, true),
      sentence.wrong.map((word) => wordOption(word, false)),
      printedSentence(sentence),
    ),
    [hint('hintFixSentence'), hint('hintFixSentenceFit')],
    { pictures: sentence.pictures },
  );
}
