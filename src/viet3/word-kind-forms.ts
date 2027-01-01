// The ways stage 2 asks what a word stands for: one word by itself, the word of a kind tapped
// where it stands in its sentence, cards sorted into the three groups, the word of another kind
// among four, and the two words of a kind tapped in their sentence.
import { NO_PROMPT } from '../grade1/grade1-item';
import { pick, type Rng, shuffle } from '../learning/seeded-rng';
import type { PromptRef } from '../reasoning/reasoning-types';
import {
  markedWords,
  ONE_OF_EACH,
  plainSentence,
  sentencePieces,
  TWO_OF_A_KIND,
} from './sentences-stage2';
import type { Viet3Question } from './viet3-item';
import { type Theme, WORD_KINDS, WORDS_BY_THEME, type WordKind } from './words-stage2';

const THEMES = Object.keys(WORDS_BY_THEME) as Theme[];
const LABELS = { thing: 'kindThing', action: 'kindAction', quality: 'kindQuality' } as const;
const FIND = { thing: 'findThing', action: 'findAction', quality: 'findQuality' } as const;
const FIND_TWO = { thing: 'twoThings', action: 'twoActions', quality: 'twoQualities' } as const;
const MEANS = { thing: 'hintThing', action: 'hintAction', quality: 'hintQuality' } as const;
const ASKS = { thing: 'hintAskThing', action: 'hintAskAction', quality: 'hintAskQuality' } as const;

const hint = (key: string): PromptRef => ({ key });
const word = (text: string): PromptRef => ({ key: 'sentence', params: { sentence: text } });

/** The answers keep their places: a child looks for them where they were. */
export function wordKind(rng: Rng): Viet3Question {
  const right = pick(rng, WORD_KINDS);
  const text = pick(
    rng,
    THEMES.flatMap((theme) => WORDS_BY_THEME[theme][right]),
  );
  return {
    kind: 'word-kind',
    about: text,
    story: { key: 'wordKind', params: { word: text } },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: WORD_KINDS.map((kind) => ({
        id: kind,
        label: { key: LABELS[kind] },
        correct: kind === right,
      })),
    },
    hints: [hint('hintAskTheWord'), hint('hintThreeKinds')],
  };
}

const optionsOf = (marked: string, asked: WordKind) =>
  markedWords(marked).map(({ text, kind }) => ({
    id: text,
    label: word(text),
    correct: kind === asked,
  }));

export function wordInSentence(rng: Rng): Viet3Question {
  const asked = pick(rng, WORD_KINDS);
  const marked = pick(rng, ONE_OF_EACH);
  const text = plainSentence(marked);
  return {
    kind: 'word-in-sentence',
    about: text,
    story: { key: FIND[asked] },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: optionsOf(marked, asked),
      inText: sentencePieces(marked),
    },
    hints: [hint(MEANS[asked]), hint(ASKS[asked])],
  };
}

/** How many cards of each kind, in the order of WORD_KINDS: every group gets at least one, and
 * none gets more than the two places standing ready for it. */
const SORT_COUNTS: readonly (readonly number[])[] = [
  [2, 1, 1],
  [1, 2, 1],
  [1, 1, 2],
  [2, 2, 1],
  [2, 1, 2],
  [1, 2, 2],
  [2, 2, 2],
];

export function sortWords(rng: Rng): Viet3Question {
  const words = WORDS_BY_THEME[pick(rng, THEMES)];
  const counts = pick(rng, SORT_COUNTS);
  const dealt = WORD_KINDS.flatMap((kind, group) =>
    shuffle(rng, words[kind])
      .slice(0, counts[group])
      .map((text) => ({ text, group })),
  );
  const cards = shuffle(rng, dealt);
  return {
    kind: 'sort-words',
    about: cards
      .map(({ text }) => text)
      .sort()
      .join(' | '),
    story: { key: 'sortWords' },
    step: {
      kind: 'match',
      prompt: NO_PROMPT,
      left: cards.map(({ text }) => word(text)),
      right: WORD_KINDS.map((kind) => ({ label: { key: LABELS[kind] } })),
      pairs: cards.map(({ group }) => group),
      groups: true,
    },
    hints: [hint('hintEachWord'), hint('hintThreeKinds')],
  };
}

export function oddWord(rng: Rng): Viet3Question {
  const words = WORDS_BY_THEME[pick(rng, THEMES)];
  const [same, other] = shuffle(rng, WORD_KINDS) as [WordKind, WordKind];
  const odd = pick(rng, words[other]);
  return {
    kind: 'odd-word',
    about: odd,
    story: { key: 'oddWord' },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: shuffle(rng, [odd, ...shuffle(rng, words[same]).slice(0, 3)]).map((text) => ({
        id: text,
        label: word(text),
        correct: text === odd,
      })),
    },
    hints: [hint('hintEachWord'), hint('hintThreeAlike')],
  };
}

const hasTwo = (marked: string, asked: WordKind): boolean =>
  markedWords(marked).filter(({ kind }) => kind === asked).length === 2;

export function twoInSentence(rng: Rng): Viet3Question {
  const asked = pick(rng, WORD_KINDS);
  const marked = pick(
    rng,
    TWO_OF_A_KIND.filter((one) => hasTwo(one, asked)),
  );
  const text = plainSentence(marked);
  return {
    kind: 'two-in-sentence',
    about: text,
    story: { key: FIND_TWO[asked] },
    step: {
      kind: 'multi',
      prompt: NO_PROMPT,
      options: optionsOf(marked, asked),
      inText: sentencePieces(marked),
    },
    hints: [hint(MEANS[asked]), hint('hintTheOther')],
  };
}
