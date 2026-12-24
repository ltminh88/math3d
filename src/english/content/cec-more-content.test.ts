// CEC words and sentences, widened: every letter stage serves at least
// eight pictured single words (Q is the named exception at seven), every
// letter has three sentences, every review template twelve, every pattern
// eighteen. The X stage serves words containing x, but a first-letter
// question still only asks about words starting with u–x.
import { describe, expect, it } from 'vitest';
import { generateItem } from '../engine/item-generators';
import { poolFor } from '../engine/items/item-shared';
import { CEC_LETTER_SENTENCES } from './cec-letter-sentences';
import { CEC_MORE_LETTER_SENTENCES } from './cec-more-letter-sentences';
import { CEC_REVIEW_SENTENCES } from './cec-review-sentences';
import { ENGLISH_PATTERN_SENTENCES } from './patterns';
import { ENGLISH_UNITS } from './units';
import { ENGLISH_WORD_BANK, wordByName } from './word-bank';

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
const letterUnit = (letter: string) => ENGLISH_UNITS.find((u) => u.title === letter.toUpperCase());

describe('CEC letter stages serve the whole bank for their letter', () => {
  it('each letter stage has at least eight pictured single words (Q: seven)', () => {
    for (const letter of LETTERS) {
      const unit = letterUnit(letter);
      expect(unit, letter).toBeDefined();
      const own = (unit?.words ?? []).filter(
        (w) =>
          !w.word.includes(' ') &&
          w.picture !== null &&
          (letter === 'x' ? w.word.includes('x') : w.word.startsWith(letter)),
      );
      expect(own.length, letter).toBeGreaterThanOrEqual(letter === 'q' ? 7 : 8);
    }
  });

  it('the bank itself holds at least eight pictured single words per letter (Q: seven)', () => {
    for (const letter of LETTERS) {
      const own = ENGLISH_WORD_BANK.filter(
        (w) =>
          !w.word.includes(' ') &&
          w.picture !== null &&
          (letter === 'x' ? w.word.includes('x') : w.word.startsWith(letter)),
      );
      expect(own.length, letter).toBeGreaterThanOrEqual(letter === 'q' ? 7 : 8);
    }
  });

  it('words whose first sound is not their letter stay out of C, S, T, W, O stages', () => {
    const banned: Record<string, string[]> = {
      c: ['chair', 'cheese', 'circle'],
      s: ['ship', 'shoe'],
      t: ['three'],
      w: ['write'],
      o: ['one'],
    };
    for (const [letter, words] of Object.entries(banned)) {
      const names = new Set(letterUnit(letter)?.words.map((w) => w.word));
      for (const word of words) expect(names.has(word), `${letter}:${word}`).toBe(false);
    }
  });
});

describe('CEC sentences', () => {
  it('three sentences per letter, all distinct, 3–4 distinct words each', () => {
    const all = new Set<string>();
    for (const letter of LETTERS) {
      const sentences = [
        CEC_LETTER_SENTENCES[letter] as readonly string[],
        ...(CEC_MORE_LETTER_SENTENCES[letter] ?? []),
      ];
      expect(sentences.length, letter).toBe(3);
      for (const sentence of sentences) {
        expect(sentence.length).toBeGreaterThanOrEqual(3);
        expect(sentence.length).toBeLessThanOrEqual(4);
        expect(new Set(sentence.map((w) => w.toLowerCase())).size).toBe(sentence.length);
        const text = sentence.join(' ');
        expect(all.has(text), text).toBe(false);
        all.add(text);
        const last = (sentence[sentence.length - 1] as string).toLowerCase();
        const singular = last.endsWith('s') ? last.slice(0, -1) : last;
        expect(wordByName(last) ?? wordByName(singular), text).toBeDefined();
      }
    }
  });

  it('twelve review sentences per template, o’clock covering 1–12', () => {
    for (const [template, sentences] of Object.entries(CEC_REVIEW_SENTENCES)) {
      expect(sentences.length, template).toBe(12);
      expect(new Set(sentences.map((s) => s.join(' '))).size).toBe(12);
    }
    const hours = CEC_REVIEW_SENTENCES['o-clock'].map((s) => s[2]);
    expect(new Set(hours).size).toBe(12);
  });

  it('eighteen sentences per pattern, all distinct', () => {
    for (const [pattern, sentences] of Object.entries(ENGLISH_PATTERN_SENTENCES)) {
      expect(sentences.length, pattern).toBe(18);
      expect(new Set(sentences.map((s) => s.join(' '))).size).toBe(18);
    }
  });
});

describe('the X stage', () => {
  it('the u–x pool includes words containing x from the stage list', () => {
    const unit = letterUnit('x');
    expect(unit).toBeDefined();
    const pool = poolFor('en-words-u-x', unit as NonNullable<typeof unit>).map((w) => w.word);
    for (const word of ['box', 'fox', 'six', 'axe', 'mix', 'fix', 'taxi', 'saxophone']) {
      expect(pool, word).toContain(word);
    }
  });

  it('letter-pick still only asks about words starting with u–x', () => {
    const unit = letterUnit('x') as NonNullable<ReturnType<typeof letterUnit>>;
    for (let seed = 0; seed < 40; seed++) {
      let state = seed * 2654435761 + 1;
      const rng = () => {
        state = (state * 1103515245 + 12345) % 2147483648;
        return state / 2147483648;
      };
      const item = generateItem('en-letters-u-x', 'letter-pick', 2, unit, rng);
      if (item.kind !== 'letter-pick') throw new Error('expected letter-pick');
      expect('uvwx').toContain(item.answer);
      expect(item.prompt.startsWith(item.answer)).toBe(true);
    }
  });
});
