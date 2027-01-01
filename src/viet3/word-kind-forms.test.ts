import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { ChoiceOption, PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { markedWords, ONE_OF_EACH, plainSentence, TWO_OF_A_KIND } from './sentences-stage2';
import type { Viet3Question } from './viet3-item';
import { renderViet3Prompt as render } from './viet3-strings';
import { oddWord, twoInSentence, wordInSentence, wordKind } from './word-kind-forms';
import { WORD_KINDS, WORDS_BY_THEME, type WordKind } from './words-stage2';

type Form = (rng: () => number) => Viet3Question;

const SEEDS = 2500;
const dealt = (form: Form): Viet3Question[] =>
  Array.from({ length: SEEDS }, (_, seed) => form(mulberry32(seed + 1)));

const optionsOf = (step: ReasoningStep): readonly ChoiceOption[] =>
  step.kind === 'choice' || step.kind === 'multi' ? step.options : [];
const printed = (step: ReasoningStep, correct: boolean): string[] =>
  optionsOf(step)
    .filter((one) => one.correct === correct)
    .map(({ label }) => render(label));

const table = new Map(
  Object.entries(WORDS_BY_THEME).flatMap(([theme, kinds]) =>
    WORD_KINDS.flatMap((kind) => kinds[kind].map((text) => [text, { theme, kind }] as const)),
  ),
);
/** What the command calls a kind, and the button of the first question. */
const CALLED: Readonly<Record<WordKind, string>> = {
  thing: 'sự vật',
  action: 'hoạt động',
  quality: 'đặc điểm',
};
const askedIn = (story: PromptRef): WordKind =>
  WORD_KINDS.find((kind) => render(story).split('\n')[0]?.includes(CALLED[kind])) as WordKind;

describe('a word by itself', () => {
  it('belongs to the kind the table gives it, and every word is asked about', () => {
    const all = dealt(wordKind);
    for (const { about, story, step } of all) {
      expect(render(story).split('\n')[1]).toBe(about);
      expect(printed(step, true)).toEqual([CALLED[table.get(about)?.kind as WordKind]]);
      expect(optionsOf(step).map(({ label }) => render(label))).toEqual(Object.values(CALLED));
    }
    expect(new Set(all.map(({ about }) => about)).size).toBe(64);
  });
});

describe('a word in a sentence', () => {
  it('is the only one of its kind among the three marked, in the order they stand', () => {
    const asked = new Set<string>();
    for (const { about, story, step } of dealt(wordInSentence)) {
      const marked = ONE_OF_EACH.find((one) => plainSentence(one) === about) as string;
      const kind = askedIn(story);
      expect(render(story).split('\n')[1]).toBe(about);
      expect(optionsOf(step).map(({ label }) => render(label))).toEqual(
        markedWords(marked).map(({ text }) => text),
      );
      expect(printed(step, true)).toEqual(
        markedWords(marked).flatMap((one) => (one.kind === kind ? [one.text] : [])),
      );
      asked.add(`${kind} ${about}`);
    }
    expect(asked.size).toBe(3 * ONE_OF_EACH.length);
  });
});

describe('the odd word out', () => {
  it('differs from the other three in its kind, never in its theme', () => {
    const odd = new Set<string>();
    const places = new Set<number>();
    for (const { about, step } of dealt(oddWord)) {
      const others = printed(step, false).map((one) => table.get(one));
      expect(printed(step, true)).toEqual([about]);
      expect(others).toHaveLength(3);
      expect(new Set(others.map((one) => one?.kind)).size).toBe(1);
      expect(others[0]?.kind).not.toBe(table.get(about)?.kind);
      expect(new Set([...others, table.get(about)].map((one) => one?.theme)).size).toBe(1);
      odd.add(about);
      places.add(optionsOf(step).findIndex(({ correct }) => correct));
    }
    expect(odd.size).toBe(64);
    expect(places.size).toBe(4);
  });
});

describe('two words of a kind', () => {
  it('are all there are in the sentence, and every sentence is asked about', () => {
    const asked = new Map<string, Set<WordKind>>();
    for (const { about, story, step } of dealt(twoInSentence)) {
      const marked = TWO_OF_A_KIND.find((one) => plainSentence(one) === about) as string;
      const kind = askedIn(story);
      const right = markedWords(marked).flatMap((one) => (one.kind === kind ? [one.text] : []));
      expect(right).toHaveLength(2);
      expect(printed(step, true)).toEqual(right);
      expect(optionsOf(step).map(({ label }) => render(label))).toEqual(
        markedWords(marked).map(({ text }) => text),
      );
      asked.set(about, new Set([...(asked.get(about) ?? []), kind]));
    }
    expect(asked.size).toBe(TWO_OF_A_KIND.length);
    for (const kind of WORD_KINDS)
      expect([...asked.values()].filter((kinds) => kinds.has(kind)).length).toBeGreaterThan(7);
  });
});

it('hints at the kind that is asked for, and at no other', () => {
  for (const { story, hints } of [...dealt(wordInSentence), ...dealt(twoInSentence)]) {
    const kind = askedIn(story);
    const first = render(hints?.[0] as PromptRef);
    for (const one of WORD_KINDS) expect(first.includes(CALLED[one]), first).toBe(one === kind);
  }
});
