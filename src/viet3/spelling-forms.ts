// The four ways stage 4 asks about spelling: the one right word of three, the one misspelt, the
// letters of two gaps in a sentence, and the one right sentence of three.
import { NO_PROMPT } from '../grade1/grade1-item';
import { pick, type Rng, shuffle } from '../learning/seeded-rng';
import type { PromptRef } from '../reasoning/reasoning-types';
import { type LetterPair, SPELLING_SENTENCES, SPELLING_WORDS } from './spelling-stage4';
import type { Viet3Question } from './viet3-item';

const PAIRS = Object.keys(SPELLING_WORDS) as LetterPair[];
/** Pairs without a rule: a child has to have seen the word. */
const NO_RULE: readonly LetterPair[] = ['tr/ch', 's/x'];

const hint = (key: string): PromptRef => ({ key });
const sentence = (text: string): PromptRef => ({ key: 'sentence', params: { sentence: text } });

/** One word and two others with other letters to mix up; the one asked for is `asked` and is
 * written one way, the two beside it the other way. */
function amongThree(rng: Rng, asked: 'right' | 'wrong'): Omit<Viet3Question, 'kind' | 'story'> {
  const pairs = shuffle(rng, PAIRS).slice(0, 3);
  const words = pairs.map((pair) => pick(rng, SPELLING_WORDS[pair]));
  const [[right]] = words as [readonly [string, string]];
  const written = words.map(([spelled, misspelt], at) =>
    (asked === 'right') === (at === 0) ? spelled : misspelt,
  );
  return {
    about: right,
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: shuffle(rng, [...written.keys()]).map((at) => ({
        id: written[at] as string,
        label: sentence(written[at] as string),
        correct: at === 0,
      })),
      solved: sentence(right),
    },
    hints: [hint('hintBeginnings'), hint('hintAllRules')],
  };
}

export const rightSpelling = (rng: Rng): Viet3Question => ({
  kind: 'right-spelling',
  story: { key: 'rightSpelling' },
  ...amongThree(rng, 'right'),
});

export const wrongSpelling = (rng: Rng): Viet3Question => ({
  kind: 'wrong-spelling',
  story: { key: 'wrongSpelling' },
  ...amongThree(rng, 'wrong'),
});

/** A sentence of the table: its two gaps, and how it reads with any letters in them. */
function sentenceWithGaps(rng: Rng) {
  const all = PAIRS.flatMap((pair) => SPELLING_SENTENCES[pair].map((text) => ({ pair, text })));
  const { pair, text } = pick(rng, all);
  const letters = [...text.matchAll(/\[(\w+)\]/g)].map(([, one]) => one as string);
  const other = (one: string) => pair.split('/').find((letter) => letter !== one) as string;
  const [first, second] = letters as [string, string];
  const fill = (...put: readonly [string, string]) => {
    const left = [...put];
    return text.replace(/\[\w+\]/g, () => left.shift() as string);
  };
  return { pair, first, second, other, fill };
}

/** Where a rule decides it is told last, with the letters it is about. */
function lastHint(pair: LetterPair): PromptRef {
  if (NO_RULE.includes(pair)) return hint('hintWriteBoth');
  const [low, high] = pair.split('/') as [string, string];
  return { key: 'hintRule', params: { low, high } };
}

export function fillLetters(rng: Rng): Viet3Question {
  const { pair, first, second, other, fill } = sentenceWithGaps(rng);
  const wrong = shuffle(rng, [
    [other(first), second],
    [first, other(second)],
    [other(first), other(second)],
  ] as const).slice(0, 2);
  const about = fill(first, second);
  return {
    kind: 'fill-letters',
    about,
    story: { key: 'fillLetters', params: { sentence: fill('__', '__') } },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: shuffle(rng, [[first, second] as const, ...wrong]).map(([one, two]) => ({
        id: `${one} ${two}`,
        label: { key: 'twoLetters', params: { first: one, second: two } },
        correct: one === first && two === second,
      })),
      solved: sentence(about),
    },
    hints: [hint(NO_RULE.includes(pair) ? 'hintWhatItIs' : 'hintAfterTheGap'), lastHint(pair)],
  };
}

export function rightSentence(rng: Rng): Viet3Question {
  const { pair, first, second, other, fill } = sentenceWithGaps(rng);
  const about = fill(first, second);
  // Three wrong sentences, two taken: with only the two one-place-wrong ones, the right
  // sentence was always the one most like the other two, and gave itself away.
  const wrong = shuffle(rng, [
    fill(other(first), second),
    fill(first, other(second)),
    fill(other(first), other(second)),
  ]).slice(0, 2);
  return {
    kind: 'right-sentence',
    about,
    story: { key: 'rightSentence' },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: shuffle(rng, [about, ...wrong]).map((text) => ({
        id: text,
        label: sentence(text),
        correct: text === about,
      })),
    },
    hints: [hint('hintCompare'), lastHint(pair)],
  };
}
