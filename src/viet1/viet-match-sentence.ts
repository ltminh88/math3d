// Match each sentence to its picture pair (stage 9): three sentences on the left, three
// pairs of pictures on the right, each pair one emoji a picture. At least two of the
// three sentences share a picture, so the child must read the whole sentence. The
// sentence table comes in as a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { ShortSentence } from './short-sentence';
import { makeVietItem, type VietItem } from './viet-item';
import { shuffled } from './viet-pick';
import { picturedSentences, sentenceText } from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

const pairKey = (sentence: ShortSentence): string => [...sentence.pictures].sort().join('|');
const sharesPicture = (a: ShortSentence, b: ShortSentence): boolean =>
  a.pictures.some((picture) => b.pictures.includes(picture));

function pickThree(rng: Rng, table: readonly ShortSentence[]): ShortSentence[] {
  const pool = picturedSentences(table);
  for (let tries = 0; tries < 200; tries++) {
    const chosen: ShortSentence[] = [];
    for (const sentence of shuffled(rng, pool)) {
      if (chosen.length >= 3) break;
      if (chosen.some((one) => pairKey(one) === pairKey(sentence))) continue;
      if (chosen.some((one) => sentenceText(one) === sentenceText(sentence))) continue;
      chosen.push(sentence);
    }
    if (chosen.length < 3) continue;
    const sharing = chosen.some((one, at) =>
      chosen.some((other, i) => i > at && sharesPicture(one, other)),
    );
    if (sharing) return chosen;
  }
  throw new Error('viet match-sentence: no three sentences with a shared picture');
}

export function matchSentence(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly ShortSentence[],
): VietItem {
  const chosen = pickThree(rng, table);
  let right = shuffled(rng, chosen);
  for (let tries = 0; tries < 10 && right.every((one, at) => one === chosen[at]); tries++)
    right = shuffled(rng, chosen);
  const sentences = chosen.map(sentenceText);
  return makeVietItem(
    stage,
    tier,
    'match-sentence',
    sentences.join(' / '),
    { key: 'matchSentence', params: { words: sentences.join(', ') } },
    [
      {
        kind: 'match',
        prompt: { key: '' },
        left: sentences.map((word) => ({ key: 'word', params: { word } })),
        right: right.map((sentence) => ({
          label: { key: 'picture', params: { picture: sentence.pictures.join('') } },
        })),
        pairs: chosen.map((sentence) => right.indexOf(sentence)),
      },
    ],
    [hint('hintMatchSentence'), hint('hintMatchSentenceWho')],
  );
}
