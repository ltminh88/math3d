// Look at a scene and choose its sentence (stage 14): the two pictures stand on the
// card, the buttons are three sentences. The two wrong sentences are other scenes'
// sentences, one sharing the first picture and one the second, and the three differ
// by at most two syllables so length never tells the answer. The table is a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { ThemeSentence } from './theme-sentence';
import { choiceStep, wordOption } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import {
  buttonSentences,
  hasWrongSceneEachSide,
  pickSentence,
  sentenceText,
  wrongSentences,
} from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

const syllables = (sentence: ThemeSentence): number => sentenceText(sentence).split(' ').length;
const nearLength = (a: ThemeSentence, b: ThemeSentence): boolean =>
  Math.abs(syllables(a) - syllables(b)) <= 2;

export function pictureSentence(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly ThemeSentence[],
): VietItem {
  const scene = pickSentence(rng, buttonSentences(table), (one) =>
    hasWrongSceneEachSide(one, table, (other) => !nearLength(one, other)),
  );
  const wrong = wrongSentences(rng, scene, table, (other) => !nearLength(scene, other));
  const buttons = [scene, ...wrong];
  return makeVietItem(
    stage,
    tier,
    'picture-sentence',
    sentenceText(scene),
    {
      key: 'pictureSentence',
      params: { words: buttons.map(sentenceText).join(', ') },
    },
    choiceStep(
      rng,
      wordOption(sentenceText(scene), true),
      wrong.map((one) => wordOption(sentenceText(one), false)),
      sentenceText(scene),
    ),
    [hint('hintPicture'), hint('hintSentencePicture')],
    { pictures: scene.pictures },
  );
}
