// The four ways stage 6 asks about words with opposite meanings: three pairs joined on a board,
// one word and its opposite among a near word and a word of the same topic, a blank the sentence
// itself demands the opposite in, and the two words tapped where they stand in their sentence.
import { NO_PROMPT } from '../grade1/grade1-item';
import { pick, type Rng, shuffle } from '../learning/seeded-rng';
import type { PromptRef } from '../reasoning/reasoning-types';
import {
  CROSSED,
  OPPOSITES,
  type OppositePair,
  oppositeSentencePieces,
  tappableWords,
} from './opposites-stage6';
import type { Viet3Question } from './viet3-item';

const hint = (key: string): PromptRef => ({ key });
const word = (text: string): PromptRef => ({ key: 'sentence', params: { sentence: text } });
const about = (pair: OppositePair): string => `${pair.a}-${pair.b}`;
const options = (rng: Rng, right: string, wrong: readonly string[]) =>
  shuffle(rng, [right, ...wrong]).map((text) => ({
    id: text,
    label: word(text),
    correct: text === right,
  }));

const crossed = new Set(CROSSED.flatMap(([one, other]) => [`${one}|${other}`, `${other}|${one}`]));

/** No word of one pair means nearly the same as a word of the other, or its reverse. */
const clearOf = (one: OppositePair, other: OppositePair): boolean => {
  const mine = [one.a, one.b, one.nearA, one.nearB];
  return (
    mine.every((text) => text !== other.a && text !== other.b) &&
    !crossed.has(`${one.a}|${other.a}`)
  );
};

export function matchOpposites(rng: Rng): Viet3Question {
  const chosen: OppositePair[] = [];
  for (const pair of shuffle(rng, OPPOSITES)) {
    if (chosen.length === 3) break;
    if (chosen.some((one) => one.topic === pair.topic || !clearOf(one, pair))) continue;
    chosen.push(pair);
  }
  const left = shuffle(rng, chosen);
  const right = shuffle(rng, chosen);
  return {
    kind: 'match-opposites',
    about: chosen.map(about).sort().join('+'),
    story: { key: 'matchOpposites' },
    step: {
      kind: 'match',
      prompt: NO_PROMPT,
      left: left.map((pair) => word(pair.a)),
      right: right.map((pair) => ({ label: word(pair.b) })),
      pairs: left.map((pair) => right.indexOf(pair)),
    },
    hints: [hint('hintOppositeWay'), hint('hintOppositeAsk')],
  };
}

export function oppositeOf(rng: Rng): Viet3Question {
  const pair = pick(rng, OPPOSITES);
  const givenFirst = rng() < 0.5;
  const given = givenFirst ? pair.a : pair.b;
  const right = givenFirst ? pair.b : pair.a;
  const near = givenFirst ? pair.nearA : pair.nearB;
  // The other wrong word is about the same thing, so only the meaning tells it apart.
  const others = OPPOSITES.filter(
    (one) => one !== pair && one.topic === pair.topic && clearOf(one, pair) && clearOf(pair, one),
  ).flatMap((one) => [one.a, one.b]);
  const other = pick(
    rng,
    others.filter(
      (text) => Math.abs(text.length - right.length) <= 6 && text !== near && text !== given,
    ),
  );
  return {
    kind: 'opposite-of',
    about: about(pair),
    story: { key: 'oppositeOf', params: { word: given } },
    step: { kind: 'choice', prompt: NO_PROMPT, options: options(rng, right, [near, other]) },
    hints: [hint('hintOppositeWay'), hint('hintOppositeAsk')],
  };
}

const BLANK = OPPOSITES.filter((pair) => pair.wrongs);
const TAP = OPPOSITES.filter((pair) => !pair.wrongs);

export function oppositeInBlank(rng: Rng): Viet3Question {
  const pair = pick(rng, BLANK);
  return {
    kind: 'opposite-in-blank',
    about: about(pair),
    story: { key: 'oppositeBlank', params: { sentence: pair.sentence } },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: options(rng, pair.b, pair.wrongs as readonly string[]),
    },
    hints: [hint('hintBlankWay'), hint('hintBlankAsk')],
  };
}

export function oppositesInSentence(rng: Rng): Viet3Question {
  const pair = pick(rng, TAP);
  const tapped = tappableWords(pair.sentence);
  return {
    kind: 'opposites-in-sentence',
    about: about(pair),
    story: { key: 'oppositesInSentence' },
    step: {
      kind: 'multi',
      prompt: NO_PROMPT,
      options: tapped.map((text) => ({
        id: text,
        label: word(text),
        correct: text.toLowerCase() === pair.a || text.toLowerCase() === pair.b,
      })),
      inText: oppositeSentencePieces(pair.sentence),
      pick: 2,
    },
    hints: [hint('hintTapWay'), hint('hintTapAsk')],
  };
}
