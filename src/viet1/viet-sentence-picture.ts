// Read a short sentence and choose its picture pair (stage 12): the sentence stands in
// the story, the buttons are three pairs of pictures, one wrong pair sharing the
// first picture, one the second. The sentence table comes in as a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { choiceStep } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { pairOption } from './viet-listen-sentence';
import {
  type AnySentence,
  pickSentence,
  printedSentence,
  type SceneSentence,
  sentenceText,
  sentenceWith,
} from './viet-sentence-pick';
import { canDealWrongScenes, wrongSentences } from './viet-wrong-scenes';

const hint = (key: string): PromptRef => ({ key });

export function sentencePicture(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly SceneSentence[],
): VietItem {
  const sentence = pickSentence(
    rng,
    table.filter((one) => one.seen || one.pictures),
    (one) => Boolean(one.seen) || canDealWrongScenes(one, table),
  );
  if (sentence.seen) {
    const seen = sentence.seen;
    const altered = (word: string): string =>
      sentence.asked ? sentenceWith(sentence as AnySentence, word) : sentenceText(sentence);
    const seenOption = (picture: string, text: string, correct: boolean) => ({
      id: text,
      label: { key: 'word', params: { word: text } },
      drawing: `picture:${picture}`,
      correct,
    });
    const wrong = (sentence.wrong ?? []).map((word, at) =>
      seenOption(seen.wrong[at] as string, altered(word), false),
    );
    return makeVietItem(
      stage,
      tier,
      'sentence-picture',
      sentenceText(sentence),
      {
        key: 'sentencePicture',
        params: {
          sentence: sentenceText(sentence),
          words: [sentenceText(sentence), ...wrong.map((one) => one.id)].join(', '),
        },
      },
      choiceStep(
        rng,
        seenOption(seen.right, sentenceText(sentence), true),
        wrong,
        printedSentence(sentence),
      ),
      [hint('hintRead'), hint('hintSentencePicture')],
    );
  }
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
