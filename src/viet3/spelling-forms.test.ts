import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { ChoiceOption, PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { fillLetters, rightSentence, rightSpelling, wrongSpelling } from './spelling-forms';
import { SPELLING_SENTENCES, SPELLING_WORDS } from './spelling-stage4';
import type { Viet3Question } from './viet3-item';
import { renderViet3Prompt as render } from './viet3-strings';

type Form = (rng: () => number) => Viet3Question;

const SEEDS = 1500;
const dealt = (form: Form): Viet3Question[] =>
  Array.from({ length: SEEDS }, (_, seed) => form(mulberry32(seed + 1)));

const optionsOf = (step: ReasoningStep): readonly ChoiceOption[] =>
  step.kind === 'choice' ? step.options : [];
const printed = (step: ReasoningStep, correct: boolean): string[] =>
  optionsOf(step)
    .filter((one) => one.correct === correct)
    .map(({ label }) => render(label));
const solvedOf = (step: ReasoningStep): string =>
  step.kind === 'choice' ? render(step.solved as PromptRef) : '';

const pairOf = new Map(
  Object.entries(SPELLING_WORDS).flatMap(([pair, words]) =>
    words.flat().map((one) => [one, pair] as const),
  ),
);
const mended = new Map(
  Object.values(SPELLING_WORDS)
    .flat()
    .map(([right, wrong]) => [wrong, right] as const),
);
const isRight = (word: string) => [...mended.values()].includes(word);
const plain = (text: string) => text.replace(/[[\]]/g, '');
const sentences = Object.values(SPELLING_SENTENCES).flat();

describe('a word among three', () => {
  it('is the only one spelled right, for every word of the table', () => {
    const all = dealt(rightSpelling);
    for (const { step } of all) {
      expect(printed(step, true).filter(isRight)).toHaveLength(1);
      expect(printed(step, false).filter((one) => mended.has(one))).toHaveLength(2);
    }
    expect(new Set(all.flatMap(({ step }) => printed(step, true))).size).toBe(mended.size);
  });

  it('or the only one misspelt, and settles on it mended', () => {
    const all = dealt(wrongSpelling);
    for (const { step } of all) {
      const [wrong] = printed(step, true) as [string];
      expect(printed(step, false).filter(isRight)).toHaveLength(2);
      expect(solvedOf(step)).toBe(mended.get(wrong));
    }
    expect(new Set(all.flatMap(({ step }) => printed(step, true))).size).toBe(mended.size);
  });

  it('stands beside words with other letters to mix up, in any of the three places', () => {
    for (const form of [rightSpelling, wrongSpelling]) {
      const places = new Set<number>();
      for (const { step } of dealt(form)) {
        const words = optionsOf(step).map(({ label }) => render(label));
        expect(new Set(words.map((one) => pairOf.get(one))).size, words.join()).toBe(3);
        places.add(optionsOf(step).findIndex(({ correct }) => correct));
      }
      expect(places.size).toBe(3);
    }
  });
});

describe('two gaps in a sentence', () => {
  it('take the letters of the table in their order, out of three of the four there are', () => {
    const all = dealt(fillLetters);
    const wrong = new Map<string, Set<string>>();
    for (const { about, story, step } of all) {
      const text = sentences.find((one) => plain(one) === about) as string;
      const letters = [...text.matchAll(/\[(\w+)\]/g)].map(([, one]) => one);
      expect(render(story).split('\n')[1]).toBe(text.replace(/\[\w+\]/g, '__'));
      expect(printed(step, true)).toEqual([letters.join(' – ')]);
      expect(optionsOf(step)).toHaveLength(3);
      expect(solvedOf(step)).toBe(about);
      wrong.set(about, new Set([...(wrong.get(about) ?? []), ...printed(step, false)]));
    }
    expect(wrong.size).toBe(sentences.length);
    for (const [about, ones] of wrong) expect(ones.size, about).toBe(3);
  });
});

describe('a sentence written in three ways', () => {
  it('is right in one of them, and has one misspelt word in each of the others', () => {
    const all = dealt(rightSentence);
    for (const { about, step } of all) {
      expect(printed(step, true)).toEqual([about]);
      const others = printed(step, false).map((one) => {
        const words = about.split(' ');
        return one.split(' ').flatMap((word, at) => (word === words[at] ? [] : [at]));
      });
      expect(others.map((at) => at.length).sort()).toSatisfy((lengths: number[]) =>
        lengths.every((n) => n === 1 || n === 2),
      );
      expect(others[0]).not.toEqual(others[1]);
    }
    expect(new Set(all.map(({ about }) => about)).size).toBe(sentences.length);
  });
});

it('tells the rule where there is one, and never where there is none', () => {
  for (const { about, hints } of [...dealt(fillLetters), ...dealt(rightSentence)]) {
    const [pair] = Object.entries(SPELLING_SENTENCES).find(([, texts]) =>
      texts.some((one) => plain(one) === about),
    ) as [string, unknown];
    const long = pair === 'c/k' ? 'k' : pair.split('/')[1];
    const last = render(hints?.[1] as PromptRef);
    expect(last.includes('chỉ đứng trước i, e, ê'), last).toBe(
      ['c/k', 'g/gh', 'ng/ngh'].includes(pair),
    );
    if (last.includes('chỉ đứng trước')) expect(last).toContain(`Chữ ${long} chỉ`);
  }
});

describe('which sentence is spelled right', () => {
  it('does not give itself away as the one most like the other two', () => {
    let alike = 0;
    const all = dealt(rightSentence);
    for (const { step } of all) {
      const shown = printed(step, true).concat(printed(step, false));
      const shared = (a: string, b: string): number =>
        a.split(' ').filter((word, at) => word === b.split(' ')[at]).length;
      const scores = shown.map((one) =>
        shown.filter((other) => other !== one).reduce((sum, other) => sum + shared(one, other), 0),
      );
      if (scores[0] === Math.max(...scores) && scores.filter((n) => n === scores[0]).length === 1)
        alike++;
    }
    expect(alike / all.length).toBeLessThanOrEqual(0.5);
  });
});
