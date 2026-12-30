// Read a short sentence and choose its picture pair (stage 12): the sentence stands in
// the story, the buttons are three pairs of pictures, at least one wrong pair sharing
// exactly one picture with the right pair. The sentence table comes in as a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { ShortSentence } from './short-sentence';
import { choiceStep } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { pairOption } from './viet-listen-sentence';
import { pickSentence, picturedSentences, sentenceText, wrongPairs } from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

export function sentencePicture(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly ShortSentence[],
): VietItem {
  const sentence = pickSentence(rng, picturedSentences(table));
  const wrong = wrongPairs(rng, sentence, table);
  const pairs = [sentence.pictures, ...wrong];
  return makeVietItem(
    stage,
    tier,
    'sentence-picture',
    sentenceText(sentence),
    {
      key: 'sentencePicture',
      params: {
        sentence: sentenceText(sentence),
        words: pairs.map((pair) => pair.join('')).join(', '),
      },
    },
    choiceStep(
      rng,
      pairOption(sentence.pictures, true),
      wrong.map((pair) => pairOption(pair, false)),
      sentenceText(sentence),
    ),
    [hint('hintRead'), hint('hintSentencePicture')],
  );
}
