// The table of stage 6: 48 pairs of words with opposite meanings, each with one sentence —
// half to fill, half to tap the two words in — and no pair that could be read two ways.
import { describe, expect, it } from 'vitest';
import { CROSSED, OPPOSITES, plainOppositeSentence, tappableWords } from './opposites-stage6';

const blank = OPPOSITES.filter((pair) => pair.sentence.includes('___'));
const tap = OPPOSITES.filter((pair) => !pair.sentence.includes('___'));
const wordsOf = (pair: (typeof OPPOSITES)[number]) => [pair.a, pair.b];

describe('the opposite pairs of stage 6', () => {
  it('are 48, no word twice, no pair against itself', () => {
    expect(OPPOSITES).toHaveLength(48);
    const words = OPPOSITES.flatMap(wordsOf);
    expect(new Set(words).size).toBe(96);
    for (const pair of OPPOSITES) expect(pair.a, pair.a).not.toBe(pair.b);
  });

  it('name crossed pairs by the first words of two different real pairs', () => {
    const firsts = OPPOSITES.map((pair) => pair.a);
    for (const [one, other] of CROSSED) {
      expect(firsts, one).toContain(one);
      expect(firsts, other).toContain(other);
      expect(one).not.toBe(other);
    }
    expect(new Set(CROSSED.map(([one, other]) => [one, other].sort().join('|'))).size).toBe(
      CROSSED.length,
    );
  });

  it('each say what they are about, at least two pairs to a topic', () => {
    const topics = new Map<string, number>();
    for (const pair of OPPOSITES) topics.set(pair.topic, (topics.get(pair.topic) ?? 0) + 1);
    for (const [topic, count] of topics) expect(count, topic).toBeGreaterThanOrEqual(2);
  });

  it('keep every button within six letters of the right one', () => {
    for (const pair of OPPOSITES) {
      for (const [given, right, near] of [
        [pair.a, pair.b, pair.nearA],
        [pair.b, pair.a, pair.nearB],
      ] as const) {
        expect(Math.abs(near.length - right.length), `${given} / ${near}`).toBeLessThanOrEqual(6);
        expect(near, given).not.toBe(right);
        expect(near, given).not.toBe(given);
      }
      for (const wrong of pair.wrongs ?? [])
        expect(Math.abs(wrong.length - pair.b.length), wrong).toBeLessThanOrEqual(6);
    }
  });

  it('have one sentence each: 24 to fill and 24 to tap, half of them near home', () => {
    expect(blank).toHaveLength(24);
    expect(tap).toHaveLength(24);
    const nearHome = OPPOSITES.filter((pair) => pair.scene !== 'other');
    expect(nearHome.length).toBeGreaterThanOrEqual(24);
    const sentences = OPPOSITES.map((pair) => plainOppositeSentence(pair.sentence));
    expect(new Set(sentences).size).toBe(48);
    for (const text of sentences) {
      expect(text, text).toMatch(/^\p{Lu}[\p{L}, _]*[.!]$/u);
      expect(text.length, text).toBeLessThanOrEqual(60);
    }
  });

  it('ask the blank for the other word of the pair, with two wrongs that fit nowhere', () => {
    for (const pair of blank) {
      const [given] = wordsOf(pair).filter((word) =>
        new RegExp(`(^| )${word}( |,|\\.)`).test(pair.sentence),
      );
      expect(given, pair.sentence).toBeDefined();
      expect(pair.wrongs, pair.sentence).toHaveLength(2);
      for (const wrong of pair.wrongs ?? []) {
        expect(wordsOf(pair), pair.sentence).not.toContain(wrong);
      }
      expect(new Set(pair.wrongs).size).toBe(2);
    }
  });

  it('tap sentences hold the pair among four to six words, and no second pair', () => {
    for (const pair of tap) {
      const tapped = tappableWords(pair.sentence).map((word) => word.toLowerCase());
      expect(tapped.length, pair.sentence).toBeGreaterThanOrEqual(4);
      expect(tapped.length, pair.sentence).toBeLessThanOrEqual(6);
      expect(tapped, pair.sentence).toContain(pair.a);
      expect(tapped, pair.sentence).toContain(pair.b);
      for (const other of OPPOSITES) {
        if (other === pair) continue;
        const both = tapped.includes(other.a) && tapped.includes(other.b);
        expect(both, `${pair.sentence} also holds ${other.a}/${other.b}`).toBe(false);
      }
      // No other tappable word means nearly the same as one of the pair.
      for (const word of tapped)
        if (word !== pair.a && word !== pair.b)
          expect([pair.nearA, pair.nearB], pair.sentence).not.toContain(word);
    }
  });
});
