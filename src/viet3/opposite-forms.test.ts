// The four ways stage 6 asks: a board of three pairs, one word and its opposite, a blank the
// sentence itself demands, and the two words tapped in their sentence. Every question has one
// answer, the hints never give it away, and no guess by length or by a word beats half.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { ChoiceOption, ReasoningStep } from '../reasoning/reasoning-types';
import { matchOpposites, oppositeInBlank, oppositeOf, oppositesInSentence } from './opposite-forms';
import { OPPOSITES, plainOppositeSentence, tappableWords } from './opposites-stage6';
import type { Viet3Question } from './viet3-item';
import { renderViet3Prompt as render } from './viet3-strings';

type Form = (rng: () => number) => Viet3Question;
const dealt = (form: Form, seeds = 2500): Viet3Question[] =>
  Array.from({ length: seeds }, (_, seed) => form(mulberry32(seed + 1)));
const optionsOf = (step: ReasoningStep): readonly ChoiceOption[] =>
  step.kind === 'choice' || step.kind === 'multi' ? step.options : [];
const labels = (step: ReasoningStep, correct: boolean): string[] =>
  optionsOf(step)
    .filter((one) => one.correct === correct)
    .map(({ label }) => render(label));
const pairOf = (about: string) => OPPOSITES.find((pair) => `${pair.a}-${pair.b}` === about);

describe('a board of three pairs', () => {
  it('joins three pairs of three topics, no word near a word of another pair', () => {
    const boards = new Set<string>();
    for (const { about, step } of dealt(matchOpposites)) {
      if (step.kind !== 'match') throw new Error('not a match');
      const left = step.left.map(render);
      const right = step.right.map(({ label }) => render(label));
      expect(left).toHaveLength(3);
      expect(right).toHaveLength(3);
      const pairs = left.map(
        (word) => OPPOSITES.find((pair) => pair.a === word) as (typeof OPPOSITES)[number],
      );
      expect(new Set(pairs.map((pair) => pair.topic)).size).toBe(3);
      left.forEach((_word, at) => {
        expect(right[step.pairs[at] as number]).toBe(pairs[at]?.b);
      });
      for (const one of pairs)
        for (const other of pairs) {
          if (one === other) continue;
          const mine = [one.a, one.b, one.nearA, one.nearB];
          const theirs = [other.a, other.b];
          expect(mine.filter((word) => theirs.includes(word))).toEqual([]);
        }
      boards.add(about);
    }
    expect(boards.size).toBeGreaterThan(48);
  });
});

describe('one word and its opposite', () => {
  it('asks every word both ways, one right button, a near word and a topic word beside it', () => {
    const asked = new Set<string>();
    for (const { about, story, step } of dealt(oppositeOf)) {
      const pair = pairOf(about) as (typeof OPPOSITES)[number];
      const given = render(story).split('\n')[1] as string;
      const right = given === pair.a ? pair.b : pair.a;
      const near = given === pair.a ? pair.nearA : pair.nearB;
      expect(labels(step, true)).toEqual([right]);
      const wrong = labels(step, false);
      expect(wrong).toContain(near);
      const other = wrong.find((word) => word !== near) as string;
      const otherPair = OPPOSITES.find((one) => one.a === other || one.b === other);
      expect(otherPair?.topic).toBe(pair.topic);
      expect(otherPair).not.toBe(pair);
      asked.add(given);
    }
    expect(asked.size).toBe(96);
  });
});

describe('a blank the sentence demands', () => {
  it('asks every blank sentence, the other word of the pair the only right button', () => {
    const asked = new Set<string>();
    for (const { about, story, step } of dealt(oppositeInBlank)) {
      const pair = pairOf(about) as (typeof OPPOSITES)[number];
      expect(render(story).split('\n')[1]).toBe(pair.sentence);
      expect(labels(step, true)).toEqual([pair.b]);
      expect(labels(step, false).sort()).toEqual([...(pair.wrongs ?? [])].sort());
      asked.add(about);
    }
    expect(asked.size).toBe(24);
  });
});

describe('two words tapped in their sentence', () => {
  it('asks every tap sentence, the pair the only two right among the tappable words', () => {
    const asked = new Set<string>();
    for (const { about, step } of dealt(oppositesInSentence)) {
      const pair = pairOf(about) as (typeof OPPOSITES)[number];
      if (step.kind !== 'multi') throw new Error('not a multi');
      expect(step.pick).toBe(2);
      expect(optionsOf(step).map(({ label }) => render(label))).toEqual(
        tappableWords(pair.sentence),
      );
      expect(
        labels(step, true)
          .map((word) => word.toLowerCase())
          .sort(),
      ).toEqual([pair.a, pair.b].sort());
      const tapped = (step.inText ?? [])
        .map((piece) =>
          typeof piece === 'number' ? render(step.options[piece]?.label as never) : piece,
        )
        .join('');
      expect(tapped).toBe(plainOppositeSentence(pair.sentence));
      asked.add(about);
    }
    expect(asked.size).toBe(24);
  });
});

describe('every question of the stage', () => {
  const forms: readonly [string, Form][] = [
    ['match-opposites', matchOpposites],
    ['opposite-of', oppositeOf],
    ['opposite-in-blank', oppositeInBlank],
    ['opposites-in-sentence', oppositesInSentence],
  ];

  it('keeps the command short, the sentence short, and the hints from naming the answer', () => {
    for (const [, form] of forms)
      for (const { story, step, hints } of dealt(form, 400)) {
        const command = render(story).split('\n')[0] as string;
        expect(command.length, command).toBeLessThanOrEqual(45);
        for (const hint of hints) {
          const text = render(hint);
          for (const right of labels(step, true))
            expect(text.toLowerCase().split(/[^\p{L}]+/u), text).not.toContain(right.toLowerCase());
        }
      }
  });

  it('gives at least 48 different questions at the first tier and 48 after it', () => {
    const first = new Set(
      [...dealt(matchOpposites), ...dealt(oppositeOf)].map(({ kind, about }) => `${kind} ${about}`),
    );
    const later = new Set(
      [...dealt(oppositeInBlank), ...dealt(oppositesInSentence)].map(
        ({ kind, about }) => `${kind} ${about}`,
      ),
    );
    expect(first.size).toBeGreaterThanOrEqual(48);
    expect(later.size).toBeGreaterThanOrEqual(48);
  });

  it('cannot be guessed by the longest button, the shortest, or any one word', () => {
    const questions = [...dealt(oppositeOf, 2000), ...dealt(oppositeInBlank, 2000)];
    expect(questions).toHaveLength(4000);
    const pick = (choose: (options: readonly ChoiceOption[]) => ChoiceOption | undefined) =>
      questions.filter(({ step }) => choose(optionsOf(step))?.correct).length / questions.length;
    const byLength = (sign: number) => (options: readonly ChoiceOption[]) =>
      [...options].sort((x, y) => sign * (render(x.label).length - render(y.label).length))[0];
    expect(pick(byLength(-1))).toBeLessThanOrEqual(0.5);
    expect(pick(byLength(1))).toBeLessThanOrEqual(0.5);
    // A word of the question itself: picking the one button that repeats it.
    const tokens = new Map<string, { seen: number; right: number }>();
    for (const { story, step } of questions) {
      const options = optionsOf(step);
      const words = options.map((option) => render(option.label).toLowerCase().split(' '));
      const asked =
        render(story)
          .toLowerCase()
          .match(/[\p{L}]+/gu) ?? [];
      for (const token of new Set(asked)) {
        const holding = options.filter((_, at) => words[at]?.includes(token));
        if (holding.length !== 1) continue;
        const count = tokens.get(token) ?? { seen: 0, right: 0 };
        count.seen += 1;
        if (holding[0]?.correct) count.right += 1;
        tokens.set(token, count);
      }
    }
    for (const [token, { seen, right }] of tokens)
      if (seen >= 100) expect(right / seen, token).toBeLessThanOrEqual(0.5);
  });
});
