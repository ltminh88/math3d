// The four ways stage 8 asks: what kind a sentence is, which of three is a command or an
// exclamation, which mark belongs in a gap in the middle of a sentence, and which sentence
// fits a moment.
import { NO_PROMPT } from '../grade1/grade1-item';
import { pick, type Rng, shuffle } from '../learning/seeded-rng';
import type { PromptRef } from '../reasoning/reasoning-types';
import {
  MARK_SENTENCES,
  type MiddleMark,
  MOMENTS,
  PURPOSE_SENTENCES,
  type PurposeKind,
  type PurposeSentence,
} from './sentences-stage8';
import type { Viet3Question } from './viet3-item';

const KINDS: readonly PurposeKind[] = ['question', 'imperative', 'exclamatory'];
const LABELS = {
  question: 'purposeQuestion',
  imperative: 'purposeImperative',
  exclamatory: 'purposeExclamatory',
} as const;
const MARKS: readonly MiddleMark[] = [':', ',', '.'];
const MARK_LABELS = { ':': 'colonMark', ',': 'commaMark', '.': 'fullStop' } as const;

const hint = (key: string): PromptRef => ({ key });
const sentence = (text: string): PromptRef => ({ key: 'sentence', params: { sentence: text } });
const printed = ({ kind, text }: PurposeSentence): string =>
  `${text}${kind === 'question' ? '?' : '!'}`;
const ofKind = (kind: PurposeKind): PurposeSentence[] =>
  PURPOSE_SENTENCES.filter((one) => one.kind === kind);

/** The three answers keep their places: a child looks for them where they were. */
export function sentencePurpose(rng: Rng): Viet3Question {
  const asked = pick(rng, PURPOSE_SENTENCES);
  const text = printed(asked);
  return {
    kind: 'sentence-purpose',
    about: text,
    story: { key: 'purposeOfSentence', params: { sentence: text } },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: KINDS.map((kind) => ({
        id: kind,
        label: { key: LABELS[kind] },
        correct: kind === asked.kind,
      })),
    },
    hints: [hint('hintPurposeRead'), hint('hintPurposeWant')],
  };
}

/** Which of three is a command, or which is an exclamation: never which is a question, its
    mark would say so. One of the two beside it ends with "!" as well, so the mark alone
    does not decide, and no sentence is much longer than the one asked for. */
export function whichPurpose(rng: Rng): Viet3Question {
  const asked = pick(rng, ['imperative', 'exclamatory'] as const);
  const right = pick(rng, ofKind(asked));
  const near = (kind: PurposeKind): PurposeSentence =>
    pick(
      rng,
      ofKind(kind).filter((one) => Math.abs(one.text.length - right.text.length) <= 6),
    );
  const shown = [
    right,
    near(asked === 'imperative' ? 'exclamatory' : 'imperative'),
    near('question'),
  ];
  return {
    kind: 'which-purpose',
    about: printed(right),
    story: { key: asked === 'imperative' ? 'whichImperative' : 'whichExclamatory' },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: shuffle(rng, shown).map((one) => ({
        id: printed(one),
        label: sentence(printed(one)),
        correct: one === right,
      })),
    },
    hints: [
      hint('hintWhichPurposeRead'),
      hint(asked === 'imperative' ? 'hintWhichImperative' : 'hintWhichExclamatory'),
    ],
  };
}

/** The mark in the gap: a colon about half the time, a comma or a full stop the rest, so
    always pressing the colon is right no more than half the time. */
export function markInBlank(rng: Rng): Viet3Question {
  const mark = pick(rng, [':', ':', ',', '.'] as const);
  const row = pick(
    rng,
    MARK_SENTENCES.filter((one) => one.mark === mark),
  );
  const whole = `${row.before}${mark} ${row.after}`;
  return {
    kind: 'mark-in-blank',
    about: whole,
    story: {
      key: 'markInBlank',
      params: { sentence: `${row.before} ___ ${row.after}` },
    },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      // The three marks keep their places and carry their names, as at the end of a
      // sentence in stage 3: a comma alone on a button is too small to tell apart.
      options: MARKS.map((one) => ({
        id: one,
        label: { key: MARK_LABELS[one] },
        correct: one === mark,
      })),
      solved: sentence(whole),
    },
    hints: [hint('hintMarkSides'), hint('hintMarkAfter')],
  };
}

export function fitsTheMoment(rng: Rng): Viet3Question {
  const { moment, right, wrongs } = pick(rng, MOMENTS);
  return {
    kind: 'fits-the-moment',
    about: moment,
    story: { key: 'fitsTheMoment', params: { moment } },
    step: {
      kind: 'choice',
      prompt: NO_PROMPT,
      options: shuffle(rng, [right, ...wrongs]).map((text) => ({
        id: text,
        label: sentence(text),
        correct: text === right,
      })),
      solved: sentence(right),
    },
    hints: [hint('hintMomentWant'), hint('hintMomentKind')],
  };
}
