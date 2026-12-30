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
  type AnySentence,
  buttonSentences,
  canDealWrongScenes,
  pickSentence,
  printedSentence,
  sentencesReadAlike,
  sentenceText,
  wrongSentences,
} from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

/** A two-picture button: the scene's sentence is its name, as a one-picture button
 * carries the name of its thing. */
export const pairOption = (sentence: AnySentence, correct: boolean): ChoiceOption => ({
  id: sentenceText(sentence),
  label: { key: 'word', params: { word: sentenceText(sentence) } },
  drawing: `picture:${(sentence.pictures ?? []).join('|')}`,
  correct,
});

export function listenSentence(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly ShortSentence[],
): VietItem {
  const alike = (one: ShortSentence, other: ShortSentence): boolean =>
    sentencesReadAlike(one, other);
  const sentence = pickSentence(rng, buttonSentences(table), (one) =>
    canDealWrongScenes(one, table, (other) => alike(one, other), 'read-alike'),
  );
  const wrong = wrongSentences(rng, sentence, table, (other) => alike(sentence, other));
  const scenes = [sentence, ...wrong];
  return makeVietItem(
    stage,
    tier,
    'listen-sentence',
    sentenceText(sentence),
    { key: 'listenSentence', params: { words: scenes.map(sentenceText).join(', ') } },
    choiceStep(
      rng,
      pairOption(sentence, true),
      wrong.map((one) => pairOption(one, false)),
      printedSentence(sentence),
    ),
    [hint('hintListen'), hint('hintListenSentence')],
    { spoken: sentenceText(sentence), needsVoice: true },
  );
}
