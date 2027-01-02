import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { ChoiceOption, PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { markedWords, ONE_OF_EACH, plainSentence, TWO_OF_A_KIND } from './sentences-stage2';
import type { Viet3Question } from './viet3-item';
import { renderViet3Prompt as render } from './viet3-strings';
import { oddWord, sortWords, twoInSentence, wordInSentence, wordKind } from './word-kind-forms';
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
/** The sentence a child taps in, joined from its pieces exactly as written. */
const tappedIn = (step: ReasoningStep): string =>
  step.kind === 'choice' || step.kind === 'multi'
    ? (step.inText ?? [])
        .map((piece) =>
          typeof piece === 'number' ? render(step.options[piece]?.label as PromptRef) : piece,
        )
        .join('')
    : '';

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
      // The sentence stands once, as the place to tap: the story does not print it again.
      expect(render(story)).not.toContain(about);
      expect(tappedIn(step)).toBe(about);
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
      expect(render(story)).not.toContain(about);
      expect(tappedIn(step)).toBe(about);
      expect(printed(step, true)).toEqual(right);
      // The command asks for two words, so Xong waits for exactly two.
      if (step.kind === 'multi') expect(step.pick).toBe(2);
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

describe('sorting words into the three groups', () => {
  it('deals six cards of the table, two for each group, each in its own', () => {
    const dealtSets = new Set<string>();
    for (const { about, story, step } of dealt(sortWords)) {
      expect(render(story)).toBe('Xếp mỗi nhóm hai từ.');
      if (step.kind !== 'match') throw new Error('no groups to sort into');
      expect(step.groups).toBe(true);
      expect(step.right.map(({ label }) => render(label))).toEqual(Object.values(CALLED));
      const cards = step.left.map(render);
      expect(cards).toHaveLength(6);
      expect(new Set(cards).size).toBe(cards.length);
      // A run asks about one theme once: two boards in a run never share a
      // theme, so they never share most of their cards either.
      expect(Object.keys(WORDS_BY_THEME)).toContain(about);
      for (const card of cards) expect(table.get(card)?.theme).toBe(about);
      cards.forEach((card, at) => {
        expect(table.get(card)?.kind, card).toBe(WORD_KINDS[step.pairs[at] as number]);
      });
      for (const kind of WORD_KINDS)
        expect(step.pairs.filter((one) => WORD_KINDS[one] === kind)).toHaveLength(2);
      dealtSets.add([...cards].sort().join(' | '));
    }
    expect(dealtSets.size).toBeGreaterThanOrEqual(48);
  });
});

it('hints never name the word or card that is the answer', () => {
  for (const { step, hints } of [...dealt(wordInSentence), ...dealt(twoInSentence)]) {
    for (const hint of hints)
      for (const right of printed(step, true)) expect(render(hint)).not.toContain(right);
  }
  for (const { step, hints } of dealt(sortWords)) {
    if (step.kind !== 'match') throw new Error('no groups to sort into');
    for (const hint of hints)
      for (const card of step.left) expect(render(hint)).not.toContain(render(card));
  }
});

it('hints at the kind that is asked for, and at no other', () => {
  for (const { story, hints } of [...dealt(wordInSentence), ...dealt(twoInSentence)]) {
    const kind = askedIn(story);
    const first = render(hints?.[0] as PromptRef);
    for (const one of WORD_KINDS) expect(first.includes(CALLED[one]), first).toBe(one === kind);
  }
});
