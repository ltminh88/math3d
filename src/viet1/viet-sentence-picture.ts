// Read a short sentence and choose its picture pair (stage 12): the sentence stands in
// the story, the buttons are three pairs of pictures, one wrong pair sharing the
// first picture, one the second. The sentence table comes in as a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { ShortSentence } from './short-sentence';
import { choiceStep } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { pairOption } from './viet-listen-sentence';
import {
  buttonSentences,
  canDealWrongScenes,
  pickSentence,
  printedSentence,
  sentenceText,
  wrongSentences,
} from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

export function sentencePicture(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly ShortSentence[],
): VietItem {
  const sentence = pickSentence(rng, buttonSentences(table), (one) =>
    canDealWrongScenes(one, table),
  );
  const wrong = wrongSentences(rng, sentence, table);
  const scenes = [sentence, ...wrong];
  return makeVietItem(
    stage,
    tier,
    'sentence-picture',
    sentenceText(sentence),
    {
      key: 'sentencePicture',
      params: {
        sentence: sentenceText(sentence),
        words: scenes.map(sentenceText).join(', '),
      },
    },
    choiceStep(
      rng,
      pairOption(sentence, true),
      wrong.map((one) => pairOption(one, false)),
      printedSentence(sentence),
    ),
    [hint('hintRead'), hint('hintSentencePicture')],
  );
}
