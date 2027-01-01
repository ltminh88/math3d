import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { ChoiceOption, PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { endMark, orderSentence, sentenceKind, whichSentence, wrongMark } from './sentence-forms';
import { CALLS, QUESTIONS, STATEMENTS } from './sentences-stage3';
import type { Viet3Question } from './viet3-item';

type Form = (rng: () => number) => Viet3Question;

const SEEDS = 1500;
const dealt = (form: Form): Viet3Question[] =>
  Array.from({ length: SEEDS }, (_, seed) => form(mulberry32(seed + 1)));

const word = (ref: PromptRef | undefined): string => String(ref?.params?.sentence ?? ref?.key);
const optionsOf = (step: ReasoningStep): readonly ChoiceOption[] =>
  step.kind === 'choice' ? step.options : [];
const rightOf = (step: ReasoningStep): ChoiceOption => {
  const right = optionsOf(step).filter(({ correct }) => correct);
  expect(right).toHaveLength(1);
  return right[0] as ChoiceOption;
};

const kindOf = new Map(STATEMENTS.map(({ kind, cards }) => [`${cards.join(' ')}.`, kind]));
/** The mark a sentence of the table ends with. */
const markOf = new Map<string, string>([
  ...[...kindOf.keys()].map((one) => [one.slice(0, -1), '.'] as const),
  ...QUESTIONS.map((one) => [one, '?'] as const),
  ...CALLS.map((one) => [one, '!'] as const),
]);

describe('what a sentence is for', () => {
  it('asks about every statement and takes the kind the table gives it', () => {
    const all = dealt(sentenceKind);
    for (const { story, step } of all)
      expect(rightOf(step).label.key).toBe(kindOf.get(word(story)));
    expect(new Set(all.map(({ story }) => word(story))).size).toBe(STATEMENTS.length);
  });

  it('keeps the three answers where they are, question after question', () => {
    for (const { step } of dealt(sentenceKind))
      expect(optionsOf(step).map(({ label }) => label.key)).toEqual([
        'introduces',
        'action',
        'quality',
      ]);
  });
});

describe('the mark at the end of a sentence', () => {
  it('asks for each of the three marks about as often, and settles on the whole sentence', () => {
    const all = dealt(endMark);
    const marks = { '.': 'fullStop', '?': 'questionMark', '!': 'exclamationMark' } as const;
    const count = new Map<string, number>();
    for (const { story, step } of all) {
      const mark = markOf.get(word(story)) as keyof typeof marks;
      expect(rightOf(step).label.key, word(story)).toBe(marks[mark]);
      expect(step.kind === 'choice' && word(step.solved)).toBe(`${word(story)}${mark}`);
      count.set(mark, (count.get(mark) ?? 0) + 1);
    }
    for (const mark of Object.keys(marks)) expect(count.get(mark), mark).toBeGreaterThan(SEEDS / 4);
    expect(new Set(all.map(({ story }) => word(story))).size).toBe(markOf.size);
  });
});

describe('cards that make a sentence', () => {
  it('deals the four cards of a statement, never lying in their right order already', () => {
    const all = dealt(orderSentence);
    for (const { step } of all) {
      if (step.kind !== 'order') throw new Error('no cards');
      const cards = step.answer.map((at) => word(step.tiles[at]));
      expect(cards.join(' ')).toBe(word(step.solved));
      expect(kindOf.has(cards.join(' ')), cards.join(' ')).toBe(true);
      expect(step.answer).not.toEqual([0, 1, 2, 3]);
      expect(step.tiles.filter((tile) => word(tile).endsWith('.'))).toHaveLength(1);
    }
    expect(new Set(all.map(({ about }) => about)).size).toBe(STATEMENTS.length);
  });
});

describe('which sentence', () => {
  it('shows one sentence of each kind and takes the one of the kind it names', () => {
    const named = { whichIntroduces: 'introduces', whichAction: 'action', whichQuality: 'quality' };
    const places = new Set<number>();
    for (const { story, step } of dealt(whichSentence)) {
      const kinds = optionsOf(step).map(({ label }) => kindOf.get(word(label)));
      expect([...kinds].sort()).toEqual(['action', 'introduces', 'quality']);
      expect(kindOf.get(word(rightOf(step).label))).toBe(named[story.key as keyof typeof named]);
      places.add(optionsOf(step).findIndex(({ correct }) => correct));
    }
    expect(places.size).toBe(3);
  });

  it('finds the one sentence with a wrong mark and settles on it mended', () => {
    const wrongMarks = new Set<string>();
    for (const { step } of dealt(wrongMark)) {
      const rows = optionsOf(step).map(({ label, correct }) => ({
        text: word(label).slice(0, -1),
        mark: word(label).slice(-1),
        correct,
      }));
      expect(rows).toHaveLength(3);
      // One that tells, one that asks, one that calls out.
      expect(rows.map(({ text }) => markOf.get(text)).sort()).toEqual(['!', '.', '?']);
      for (const { text, mark, correct } of rows) {
        expect(mark === markOf.get(text), text).toBe(!correct);
        if (!correct) continue;
        wrongMarks.add(`${markOf.get(text)}${mark}`);
        expect(step.kind === 'choice' && word(step.solved)).toBe(`${text}${markOf.get(text)}`);
      }
    }
    // A statement or a glad call may well end with the other's mark: that is never called wrong.
    expect([...wrongMarks].sort()).toEqual(['!?', '.?', '?!', '?.']);
  });
});
