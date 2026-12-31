// True or false about a scene (stage 14): two pictures stand on the card and the
// sentence is the statement to judge. Half the time it fits the scene; half the time
// it is another scene's sentence sharing exactly one picture — another person, or
// another thing. The sentence table comes in as a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { ThemeSentence } from './theme-sentence';
import { makeVietItem, type VietItem } from './viet-item';
import { pick } from './viet-pick';
import { buttonSentences, pickSentence, printedSentence, sentenceText } from './viet-sentence-pick';
import { canDealWrongScenes, wrongSentences } from './viet-wrong-scenes';

const hint = (key: string): PromptRef => ({ key });

export function sentenceTrueFalse(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly ThemeSentence[],
): VietItem {
  const scene = pickSentence(rng, buttonSentences(table), (one) => canDealWrongScenes(one, table));
  const right = rng() < 0.5;
  const statement = right ? scene : pick(rng, wrongSentences(rng, scene, table));
  return makeVietItem(
    stage,
    tier,
    'sentence-true-false',
    sentenceText(scene),
    { key: 'sentenceTrueFalse', params: { words: sentenceText(statement) } },
    [
      {
        kind: 'verdict',
        prompt: { key: '' },
        statement: printedSentence(statement),
        answer: right,
      },
    ],
    [hint('hintPicture'), hint('hintSentenceTrueFalse')],
    { pictures: scene.pictures },
  );
}
