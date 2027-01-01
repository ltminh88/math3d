// The five ways stage 3 asks about a sentence: what it is for, the mark it ends with, its cards in
// order, which of three does what, and which of three ends with a wrong mark.
import { NO_PROMPT } from '../grade1/grade1-item';
import { pick, type Rng, shuffle } from '../learning/seeded-rng';
import type { PromptRef } from '../reasoning/reasoning-types';
import {
  CALLS,
  QUESTIONS,
  STATEMENTS,
  type Statement,
  type StatementKind,
} from './sentences-stage3';
import type { Viet3Question } from './viet3-item';

type EndMark = '.' | '?' | '!';

const KINDS: readonly StatementKind[] = ['introduces', 'action', 'quality'];
const MARKS: readonly EndMark[] = ['.', '?', '!'];
const MARK_NAMES = { '.': 'fullStop', '?': 'questionMark', '!': 'exclamationMark' } as const;
const WHICH = {
  introduces: 'whichIntroduces',
  action: 'whichAction',
  quality: 'whichQuality',
} as const;

const hint = (key: string): PromptRef => ({ key });
const sentence = (text: string): PromptRef => ({ key: 'sentence', params: { sentence: text } });
const textOf = ({ cards }: Statement): string => cards.join(' ');

const SENTENCES: Readonly<Record<EndMark, readonly string[]>> = {
  '.': STATEMENTS.map(textOf),
  '?': QUESTIONS,
  '!': CALLS,
};

/** The marks wrong-mark may print where another belongs. A full stop and an exclamation mark
    may change places after somebody has called out, so wrong-mark never holds those two
    against each other; end-mark still offers all three. */
const WRONG_MARKS: Readonly<Record<EndMark, readonly EndMark[]>> = {
  '.': ['?'],
  '?': ['.', '!'],
  '!': ['?'],
};

/** The answers keep their places: a child looks for them where they were. */
export function sentenceKind(rng: Rng): Viet3Question {
  const asked = pick(rng, STATEMENTS);
  const text = `${textOf(asked)}.`;
  return {
    kind: 'sentence-kind',
    about: text,
    story: { key: 'sentenceKind', params: { sentence: text } },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: KINDS.map((kind) => ({
        id: kind,
        label: { key: kind },
        correct: kind === asked.kind,
      })),
    },
    hints: [hint('hintSentenceAbout'), hint('hintSentenceKinds')],
  };
}

export function endMark(rng: Rng): Viet3Question {
  const right = pick(rng, MARKS);
  const text = pick(rng, SENTENCES[right]);
  return {
    kind: 'end-mark',
    about: `${text}${right}`,
    story: { key: 'endMark', params: { sentence: text } },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: MARKS.map((mark) => ({
        id: MARK_NAMES[mark],
        label: { key: MARK_NAMES[mark] },
        correct: mark === right,
      })),
      solved: sentence(`${text}${right}`),
    },
    hints: [hint('hintReadAsSaid'), hint('hintMarks')],
  };
}

export function orderSentence(rng: Rng): Viet3Question {
  const { cards } = pick(rng, STATEMENTS);
  const text = `${cards.join(' ')}.`;
  const printed = cards.map((card, at) => (at === cards.length - 1 ? `${card}.` : card));
  let order = shuffle(rng, [...cards.keys()]);
  while (order.every((card, at) => card === at)) order = shuffle(rng, order);
  return {
    kind: 'order-sentence',
    about: text,
    story: { key: 'orderSentence' },
    step: {
      kind: 'order',
      prompt: NO_PROMPT,
      tiles: order.map((card) => sentence(printed[card] as string)),
      answer: [...cards.keys()].map((card) => order.indexOf(card)),
      solved: sentence(text),
    },
    hints: [hint('hintOrderEnds'), hint('hintOrderRead')],
  };
}

export function whichSentence(rng: Rng): Viet3Question {
  const asked = pick(rng, STATEMENTS);
  const shown = KINDS.map((kind) =>
    kind === asked.kind
      ? asked
      : pick(
          rng,
          STATEMENTS.filter((one) => one.kind === kind),
        ),
  );
  return {
    kind: 'which-sentence',
    about: `${textOf(asked)}.`,
    story: { key: WHICH[asked.kind] },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: shuffle(rng, shown).map((one) => ({
        id: textOf(one),
        label: sentence(`${textOf(one)}.`),
        correct: one === asked,
      })),
    },
    hints: [hint('hintWhichAbout'), hint('hintWhichKinds')],
  };
}

export function wrongMark(rng: Rng): Viet3Question {
  const wrongAt = pick(rng, MARKS);
  const shown = MARKS.map((mark) => ({ mark, text: pick(rng, SENTENCES[mark]) }));
  const { text } = shown[MARKS.indexOf(wrongAt)] as (typeof shown)[number];
  const printed = pick(rng, WRONG_MARKS[wrongAt]);
  return {
    kind: 'wrong-mark',
    about: `${text}${wrongAt}`,
    story: { key: 'wrongMark' },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: shuffle(rng, shown).map((one) => ({
        id: one.text,
        label: sentence(`${one.text}${one.mark === wrongAt ? printed : one.mark}`),
        correct: one.mark === wrongAt,
      })),
      solved: sentence(`${text}${wrongAt}`),
    },
    hints: [hint('hintWrongMark'), hint('hintMarks')],
  };
}
