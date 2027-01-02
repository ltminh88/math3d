// The words and sentences of stage 2: one word, one kind, and nothing else in a sentence that a child
// could take for the word asked for.
import { describe, expect, it } from 'vitest';
import { markedWords, ONE_OF_EACH, plainSentence, TWO_OF_A_KIND } from './sentences-stage2';
import { WORD_KINDS, WORDS_BY_THEME, type WordKind } from './words-stage2';

const words = Object.entries(WORDS_BY_THEME).flatMap(([theme, kinds]) =>
  WORD_KINDS.flatMap((kind) => kinds[kind].map((text) => ({ theme, kind, text }))),
);
const sentences = [...ONE_OF_EACH, ...TWO_OF_A_KIND];
const count = (marked: string, kind: WordKind) =>
  markedWords(marked).filter((one) => one.kind === kind).length;
/** Words that hold a sentence together: no thing, no action, no quality. */
const PLAIN_WORDS =
  'rất thật đang vừa mãi xuống về lên trên quanh theo và có nào ơi nhé thôi'.split(' ');

describe('the words of stage 2', () => {
  it('are 64 words of two syllables, none twice', () => {
    expect(words).toHaveLength(64);
    expect(new Set(words.map(({ text }) => text)).size).toBe(64);
    for (const { text } of words) expect(text.split(' '), text).toHaveLength(2);
  });

  it('are at least four of each kind in every theme, and about as many of each kind in all', () => {
    for (const [theme, kinds] of Object.entries(WORDS_BY_THEME))
      for (const kind of WORD_KINDS)
        expect(kinds[kind].length, `${theme} ${kind}`).toBeGreaterThanOrEqual(4);
    for (const kind of WORD_KINDS)
      expect(words.filter((one) => one.kind === kind).length, kind).toBeGreaterThanOrEqual(21);
  });
});

describe('the sentences of stage 2', () => {
  it('are 48 short ones, each with a capital, an end mark and no mark left over', () => {
    expect(ONE_OF_EACH).toHaveLength(24);
    expect(TWO_OF_A_KIND).toHaveLength(24);
    expect(new Set(sentences.map(plainSentence)).size).toBe(48);
    for (const marked of sentences) {
      const text = plainSentence(marked);
      expect(text, text).toMatch(/^\p{Lu}[\p{L}, ]*[.!]$/u);
      expect(text.length, text).toBeLessThanOrEqual(46);
      const inMarks = markedWords(marked).map((one) => one.text);
      expect(new Set(inMarks).size, text).toBe(inMarks.length);
    }
  });

  it('leave no thing, action or quality without its mark', () => {
    for (const marked of sentences) {
      const rest = marked.replace(/\{[^}]+\}|\[[^\]]+\]|\([^)]+\)/g, ' ');
      for (const one of rest.split(/[\s,.!]+/).filter(Boolean))
        expect(PLAIN_WORDS, plainSentence(marked)).toContain(one);
    }
  });

  it('give a word one kind, in every sentence and in the table of words', () => {
    const kindOf = new Map<string, WordKind>();
    for (const { text, kind } of [...words, ...sentences.flatMap(markedWords)]) {
      const known = kindOf.get(text.toLowerCase());
      if (known) expect(kind, text).toBe(known);
      kindOf.set(text.toLowerCase(), kind);
    }
  });

  it('have one word of each kind in the first list, each kind in changing places', () => {
    const places = new Map<WordKind, Set<number>>(WORD_KINDS.map((kind) => [kind, new Set()]));
    for (const marked of ONE_OF_EACH) {
      const kinds = markedWords(marked).map(({ kind }) => kind);
      expect([...kinds].sort(), plainSentence(marked)).toEqual([...WORD_KINDS].sort());
      kinds.forEach((kind, at) => {
        places.get(kind)?.add(at);
      });
    }
    for (const [kind, at] of places) expect(at.size, kind).toBeGreaterThanOrEqual(2);
  });

  it('let no kind stand first or last in over half of the first list', () => {
    for (const kind of WORD_KINDS) {
      const first = ONE_OF_EACH.filter((marked) => markedWords(marked)[0]?.kind === kind).length;
      const last = ONE_OF_EACH.filter(
        (marked) => markedWords(marked)[markedWords(marked).length - 1]?.kind === kind,
      ).length;
      expect(first, `${kind} first`).toBeLessThanOrEqual(12);
      expect(last, `${kind} last`).toBeLessThanOrEqual(12);
    }
  });

  it('have two of some kind in the second, among four to six words', () => {
    for (const marked of TWO_OF_A_KIND) {
      const all = markedWords(marked).length;
      expect(all, plainSentence(marked)).toBeGreaterThanOrEqual(4);
      expect(all, plainSentence(marked)).toBeLessThanOrEqual(6);
      expect(
        WORD_KINDS.some((kind) => count(marked, kind) === 2),
        plainSentence(marked),
      ).toBe(true);
    }
    for (const kind of WORD_KINDS)
      expect(
        TWO_OF_A_KIND.filter((marked) => count(marked, kind) === 2).length,
        kind,
      ).toBeGreaterThanOrEqual(8);
  });
});
