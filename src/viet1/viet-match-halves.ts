// Match the two halves of three sentences (stage 15): the first halves stand on the
// left, the second halves on the right, both in words, dealt by the match step as
// match-sentence is. No first half could take another sentence's second half either
// way (alsoTakes), the three first halves differ, the three second halves differ, and
// the right side never stands already in its right order. The table is a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { ThemeSentence } from './theme-sentence';
import { makeVietItem, type VietItem } from './viet-item';
import { shuffled } from './viet-pick';
import { sentenceText } from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

interface Halves {
  readonly sentence: ThemeSentence;
  readonly first: string;
  readonly second: string;
}

const halvesOf = (sentence: ThemeSentence): Halves | undefined => {
  const cut = sentence.cut;
  if (!cut || cut <= 0 || cut >= sentence.cards.length) return undefined;
  return {
    sentence,
    first: sentence.cards.slice(0, cut).join(' '),
    second: sentence.cards.slice(cut).join(' '),
  };
};

/** Two sentences may stand on one card: neither first half could take the other's
 * second half, and both halves differ. */
const standsWith = (one: Halves, other: Halves): boolean =>
  one.first !== other.first &&
  one.second !== other.second &&
  !(one.sentence.alsoTakes?.includes(other.second) ?? false) &&
  !(other.sentence.alsoTakes?.includes(one.second) ?? false);

function pickThree(rng: Rng, table: readonly ThemeSentence[]): Halves[] {
  const pool = table.flatMap((sentence) => {
    const halves = halvesOf(sentence);
    return halves ? [halves] : [];
  });
  for (let tries = 0; tries < 200; tries++) {
    const chosen: Halves[] = [];
    for (const one of shuffled(rng, pool)) {
      if (chosen.length >= 3) break;
      if (chosen.every((other) => standsWith(one, other))) chosen.push(one);
    }
    if (chosen.length === 3) return chosen;
  }
  throw new Error('viet match-halves: no three sentences that stand together');
}

export function matchHalves(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly ThemeSentence[],
): VietItem {
  const chosen = pickThree(rng, table);
  let right = shuffled(rng, chosen);
  for (let tries = 0; tries < 10 && right.every((one, at) => one === chosen[at]); tries++)
    right = shuffled(rng, chosen);
  const sentences = chosen.map((one) => sentenceText(one.sentence));
  return makeVietItem(
    stage,
    tier,
    'match-halves',
    sentences.join(' / '),
    {
      key: 'matchHalves',
      params: {
        words: [...chosen.map((one) => one.first), ...right.map((one) => one.second)].join(', '),
      },
    },
    [
      {
        kind: 'match',
        prompt: { key: '' },
        left: chosen.map((one) => ({ key: 'word', params: { word: one.first } })),
        right: right.map((one) => ({ label: { key: 'word', params: { word: one.second } } })),
        pairs: chosen.map((one) => right.indexOf(one)),
      },
    ],
    [hint('hintMatchHalves'), hint('hintMatchHalvesRead')],
  );
}
