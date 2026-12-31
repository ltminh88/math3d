// Fill the missing word of a sentence (stages 9–14): the two pictures stand on the card
// when the sentence has a scene, the sentence stands in the story with a blank where the
// asked card was, and the buttons are the asked word and its two wrong words. A sentence
// with no scene asks by words alone, and its hints never mention a picture. The sentence
// table is a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { choiceStep, wordOption } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import {
  type AnySentence,
  pickSentence,
  printedSentence,
  sentenceText,
  sentenceWith,
} from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

export function fillWord(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly AnySentence[],
): VietItem {
  const sentence = pickSentence(rng, table);
  const buttons = [sentence.asked, ...sentence.wrong];
  const pictures = sentence.seen ? [sentence.seen.right] : sentence.pictures;
  return makeVietItem(
    stage,
    tier,
    'fill-word',
    sentenceText(sentence),
    {
      key: pictures ? 'fillWord' : 'fillWordNoPicture',
      params: { blank: sentenceWith(sentence, '___'), words: buttons.join(', ') },
    },
    choiceStep(
      rng,
      wordOption(sentence.asked, true),
      sentence.wrong.map((word) => wordOption(word, false)),
      printedSentence(sentence),
    ),
    [hint(pictures ? 'hintFillWord' : 'hintFillWordNoPicture'), hint('hintFillWordTry')],
    { pictures },
  );
}
