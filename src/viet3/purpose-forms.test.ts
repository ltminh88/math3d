import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { ChoiceOption, PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { fitsTheMoment, markInBlank, sentencePurpose, whichPurpose } from './purpose-forms';
import { purposeWords } from './purpose-words';
import { sentenceWords } from './sentence-words';
import { MARK_SENTENCES, MOMENTS, PURPOSE_SENTENCES } from './sentences-stage8';
import type { Viet3Question } from './viet3-item';

type Form = (rng: () => number) => Viet3Question;

const SEEDS = 4000;
const dealt = (form: Form): Viet3Question[] =>
  Array.from({ length: SEEDS }, (_, seed) => form(mulberry32(seed + 1)));

const optionsOf = (step: ReasoningStep): readonly ChoiceOption[] =>
  step.kind === 'choice' ? step.options : [];
const rightOf = (step: ReasoningStep): ChoiceOption => {
  const right = optionsOf(step).filter(({ correct }) => correct);
  expect(right).toHaveLength(1);
  return right[0] as ChoiceOption;
};
const word = (ref: PromptRef | undefined): string => String(ref?.params?.sentence ?? ref?.key);
const labelOf = ({ label }: ChoiceOption): string =>
  label.key === 'sentence'
    ? word(label)
    : (purposeWords.vi[label.key as keyof typeof purposeWords.vi] ??
      sentenceWords.vi[label.key as keyof typeof sentenceWords.vi] ??
      label.key);

const kindOf = new Map(
  PURPOSE_SENTENCES.map(({ kind, text }) => [`${text}${kind === 'question' ? '?' : '!'}`, kind]),
);
const markOf = new Map(
  MARK_SENTENCES.map(({ before, mark, after }) => [`${before} ___ ${after}`, mark]),
);
const momentOf = new Map(MOMENTS.map(({ moment, right }) => [moment, right]));

describe('what kind a sentence is', () => {
  it('asks about every sentence and takes the kind the table gives it', () => {
    const all = dealt(sentencePurpose);
    const labels = {
      question: 'purposeQuestion',
      imperative: 'purposeImperative',
      exclamatory: 'purposeExclamatory',
    };
    for (const { story, step } of all)
      expect(rightOf(step).label.key).toBe(labels[kindOf.get(word(story)) as keyof typeof labels]);
    expect(new Set(all.map(({ story }) => word(story))).size).toBe(PURPOSE_SENTENCES.length);
  });

  it('keeps the three answers where they are, question after question', () => {
    for (const { step } of dealt(sentencePurpose))
      expect(optionsOf(step).map(({ label }) => label.key)).toEqual([
        'purposeQuestion',
        'purposeImperative',
        'purposeExclamatory',
      ]);
  });
});

describe('which sentence', () => {
  it('asks for a command or an exclamation, with another "!" beside the right one', () => {
    const asked = { whichImperative: 'imperative', whichExclamatory: 'exclamatory' };
    const places = new Set<number>();
    const counts = new Map<string, number>();
    for (const { story, step } of dealt(whichPurpose)) {
      const kinds = optionsOf(step).map((one) => kindOf.get(labelOf(one)));
      expect([...kinds].sort()).toEqual(['exclamatory', 'imperative', 'question']);
      expect(kindOf.get(labelOf(rightOf(step)))).toBe(asked[story.key as keyof typeof asked]);
      // A wrong sentence ends with "!" too, so the mark alone does not decide.
      const wrong = optionsOf(step).filter(({ correct }) => !correct);
      expect(wrong.some((one) => labelOf(one).endsWith('!'))).toBe(true);
      const right = labelOf(rightOf(step));
      for (const one of wrong)
        expect(Math.abs(labelOf(one).length - right.length)).toBeLessThanOrEqual(6);
      places.add(optionsOf(step).findIndex(({ correct }) => correct));
      counts.set(story.key as string, (counts.get(story.key as string) ?? 0) + 1);
    }
    expect(places.size).toBe(3);
    for (const key of Object.keys(asked)) expect(counts.get(key), key).toBeGreaterThan(SEEDS / 3);
  });
});

describe('the mark in the gap', () => {
  it('takes the mark of the table, a colon about half the time', () => {
    const counts = new Map<string, number>();
    for (const { story, step } of dealt(markInBlank)) {
      const mark = markOf.get(word(story)) as string;
      const labels = { ':': 'dấu hai chấm (:)', ',': 'dấu phẩy (,)', '.': 'dấu chấm (.)' };
      expect(labelOf(rightOf(step))).toBe(labels[mark as keyof typeof labels]);
      // The three marks keep their places, named as at the end of a sentence.
      expect(optionsOf(step).map(labelOf)).toEqual([
        'dấu hai chấm (:)',
        'dấu phẩy (,)',
        'dấu chấm (.)',
      ]);
      expect(step.kind === 'choice' && word(step.solved)).toBe(
        word(story).replace(' ___ ', `${mark} `),
      );
      counts.set(mark, (counts.get(mark) ?? 0) + 1);
    }
    expect(counts.get(':')).toBeGreaterThan(SEEDS * 0.45);
    expect(counts.get(':')).toBeLessThan(SEEDS * 0.55);
    expect(counts.get(',')).toBeGreaterThan(SEEDS / 5);
    expect(counts.get('.')).toBeGreaterThan(SEEDS / 5);
  });
});

describe('the sentence that fits the moment', () => {
  it('takes the right sentence of the table for every moment', () => {
    const all = dealt(fitsTheMoment);
    for (const { story, step } of all)
      expect(labelOf(rightOf(step))).toBe(momentOf.get(String(story.params?.moment)));
    expect(new Set(all.map(({ about }) => about)).size).toBe(MOMENTS.length);
  });
});

/** The words that say what kind a sentence is: they are what is being taught, so guessing
    by one of them is not counted against the table. */
const TAUGHT = new Set([
  'hãy',
  'đừng',
  'nhé',
  'đi',
  'thôi',
  'gì',
  'mấy',
  'ai',
  'đâu',
  'bao',
  'giờ',
  'vì',
  'sao',
  'chưa',
  'nào',
  'không',
  'khi',
  'làm',
  'ôi',
  'chà',
  'hoan',
  'hô',
  'ồ',
  'ô',
  'quá',
  'thật',
  'đấy',
]);
const tokens = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/[.,?!:"]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

describe('guessing', () => {
  it.each([
    ['sentence-purpose', sentencePurpose],
    ['which-purpose', whichPurpose],
    ['mark-in-blank', markInBlank],
    ['fits-the-moment', fitsTheMoment],
  ] as const)('pays no more than half the time at %s', (_name, form) => {
    const all = dealt(form);
    const rows = all.map(({ step }) =>
      optionsOf(step).map((one) => ({ text: labelOf(one), correct: one.correct })),
    );
    const rate = (pickAt: (row: (typeof rows)[number]) => number): number =>
      rows.filter((row) => row[pickAt(row)]?.correct).length / rows.length;
    const extreme = (longest: boolean) => (row: (typeof rows)[number]) => {
      const lengths = row.map(({ text }) => text.length);
      return lengths.indexOf(longest ? Math.max(...lengths) : Math.min(...lengths));
    };
    expect(rate(extreme(true)), 'longest').toBeLessThanOrEqual(0.5);
    expect(rate(extreme(false)), 'shortest').toBeLessThanOrEqual(0.5);
    const words = new Set(rows.flatMap((row) => row.flatMap(({ text }) => tokens(text))));
    for (const one of words) {
      if (TAUGHT.has(one)) continue;
      // Always press a button holding this word, the first button when none does.
      const guessed = rate((row) => {
        const at = row.findIndex(({ text }) => tokens(text).includes(one));
        return at < 0 ? 0 : at;
      });
      expect(guessed, `the word "${one}"`).toBeLessThanOrEqual(0.5);
    }
  });
  it('pays no more than half the time to pick the sentence sharing most words with the moment', () => {
    let credit = 0;
    const all = dealt(fitsTheMoment);
    for (const { story, step } of all) {
      const moment = new Set(tokens(String(story.params?.moment)));
      const scores = optionsOf(step).map(
        (one) => tokens(labelOf(one)).filter((token) => moment.has(token)).length,
      );
      const best = Math.max(...scores);
      const tied = scores.filter((score) => score === best).length;
      if (scores[optionsOf(step).findIndex(({ correct }) => correct)] === best) credit += 1 / tied;
    }
    expect(credit / all.length).toBeLessThanOrEqual(0.5);
  });
});
