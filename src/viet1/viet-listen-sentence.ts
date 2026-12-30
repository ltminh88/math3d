// Listen to a short sentence and choose its picture pair (stage 10, only with a voice):
// the speaker reads the whole sentence, the buttons are three pairs of pictures, at
// least one wrong pair sharing exactly one picture with the right pair. No wrong pair
// belongs to a sentence read the same as the heard one somewhere in the country. The
// sentence table comes in as a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption, PromptRef } from '../reasoning/reasoning-types';
import type { ShortSentence } from './short-sentence';
import { choiceStep } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import {
  pickSentence,
  picturedSentences,
  sentencesReadAlike,
  sentenceText,
  wrongPairs,
} from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

export const pairOption = (pair: readonly [string, string], correct: boolean): ChoiceOption => ({
  id: pair.join(''),
  label: { key: 'picture', params: { picture: pair.join('') } },
  drawing: `picture:${pair.join('')}`,
  correct,
});

export function listenSentence(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly ShortSentence[],
): VietItem {
  const sentence = pickSentence(rng, picturedSentences(table));
  const wrong = wrongPairs(rng, sentence, table, (other) => sentencesReadAlike(sentence, other));
  const pairs = [sentence.pictures, ...wrong];
  return makeVietItem(
    stage,
    tier,
    'listen-sentence',
    sentenceText(sentence),
    { key: 'listenSentence', params: { words: pairs.map((pair) => pair.join('')).join(', ') } },
    choiceStep(
      rng,
      pairOption(sentence.pictures, true),
      wrong.map((pair) => pairOption(pair, false)),
      sentenceText(sentence),
    ),
    [hint('hintListen'), hint('hintListenSentence')],
    { spoken: sentenceText(sentence), needsVoice: true },
  );
}
