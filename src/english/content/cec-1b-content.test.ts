// Phase 1B content tests: the 44 CEC key words + 6 sentence-support words
// + vet (R212: the V letter sentence), the 26 own letter sentences and the
// 12 own review sentences. The unit checks (unit words, ≥ 2 kinds, skill ids)
// belong to the units step, when units 9–49 exist.
import { describe, expect, it } from 'vitest';
import { CEC_LETTER_SENTENCES } from './cec-letter-sentences';
import { CEC_REVIEW_SENTENCES } from './cec-review-sentences';
import { ENGLISH_PATTERN_SENTENCES } from './patterns';
import { ENGLISH_WORD_BANK } from './word-bank';

const byName = new Map(ENGLISH_WORD_BANK.map((w) => [w.word, w]));
const singular = (word: string): string => (word.endsWith('s') ? word.slice(0, -1) : word);
const resolvesToBank = (word: string): boolean => byName.has(word) || byName.has(singular(word));

/** The 44 key words (researcher-02 §A1) + 6 the review sentences need + vet
 * (R212: the V letter sentence, "The vet likes vans"). */
const NEW_WORDS_1B: readonly string[] = [
  'alligator',
  'bear',
  'bat',
  'butterfly',
  'dinosaur',
  'drum',
  'fairy',
  'girl',
  'gorilla',
  'hippo',
  'iguana',
  'igloo',
  'jam',
  'jelly',
  'kangaroo',
  'leaves',
  'lollipop',
  'monster',
  'mushroom',
  'ninja',
  'nap',
  'ostrich',
  'pirate',
  'parrot',
  'princess',
  'popcorn',
  'pear',
  'quiet',
  'quack',
  'rag',
  'racket',
  'superhero',
  'spider',
  'snail',
  'ten',
  'tennis',
  'tent',
  'vampire',
  'witch',
  'watch',
  'axe',
  'yeti',
  'zombie',
  'zip',
  // Sentence support: the o-clock template needs two/four (six/ten were in
  // the bank); the I'm template needs four emotion words. R212: vet is the
  // V letter sentence's first word ("The vet likes vans").
  'two',
  'four',
  'happy',
  'sad',
  'tired',
  'hungry',
  'vet',
];

describe('1B word bank', () => {
  it('holds the 44 key words plus the 7 the sentences need', () => {
    // 158 words before 1B + 51 new ones; later phases may add more.
    expect(ENGLISH_WORD_BANK.length).toBeGreaterThanOrEqual(209);
    for (const word of NEW_WORDS_1B) {
      const bank = byName.get(word);
      expect(bank, word).toBeDefined();
      expect(bank?.gloss.trim().length).toBeGreaterThan(0);
      expect(bank?.picture?.trim().length).toBeGreaterThan(0);
    }
  });

  it('gives every bank word a picture no other bank word uses (R241)', () => {
    for (const { word } of ENGLISH_WORD_BANK) {
      const picture = byName.get(word)?.picture;
      const users = ENGLISH_WORD_BANK.filter((w) => w.picture === picture);
      expect(
        users.map((w) => w.word),
        word,
      ).toEqual([word]);
    }
  });

  it('keeps the Look-shared words with the CEC gloss (ten is a number)', () => {
    // bat/butterfly/ten already live in the Look bank; they join the CEC bank
    // so CEC units can reference them, and their Look clips play through
    // englishClipUrlAny (Look first). CEC numbers read "số mười", like "số sáu".
    expect(byName.get('ten')?.gloss).toBe('số mười');
    expect(byName.get('bat')?.gloss).toBe('con dơi');
    expect(byName.get('butterfly')?.gloss).toBe('con bướm');
  });
});

describe('letter sentences', () => {
  it('has exactly one sentence per letter a–z', () => {
    expect(Object.keys(CEC_LETTER_SENTENCES).sort()).toEqual(
      'abcdefghijklmnopqrstuvwxyz'.split(''),
    );
  });

  it('each sentence is 3–4 tiles (≤ 6 words), all-distinct, ending on a bank word', () => {
    for (const [letter, sentence] of Object.entries(CEC_LETTER_SENTENCES)) {
      expect(sentence.length, letter).toBeGreaterThanOrEqual(3);
      expect(sentence.length, letter).toBeLessThanOrEqual(4);
      expect(new Set(sentence).size, letter).toBe(sentence.length);
      const last = sentence[sentence.length - 1] as string;
      expect(resolvesToBank(last), `${letter}: last word ${last}`).toBe(true);
      expect(
        sentence.some((w) => resolvesToBank(w)),
        letter,
      ).toBe(true);
    }
  });

  it('every content word starts with the sentence letter', () => {
    const functionWords = new Set(['The', 'likes', 'I', 'like']);
    for (const [letter, sentence] of Object.entries(CEC_LETTER_SENTENCES)) {
      for (const word of sentence) {
        if (functionWords.has(word)) continue;
        expect(word[0]?.toLowerCase(), `${letter}: ${word}`).toBe(letter);
      }
    }
  });

  it('duplicates no sentence in any other bank', () => {
    const joined = new Set<string>();
    for (const sentences of Object.values(ENGLISH_PATTERN_SENTENCES)) {
      for (const s of sentences) joined.add(s.join(' '));
    }
    for (const sentences of Object.values(CEC_REVIEW_SENTENCES)) {
      for (const s of sentences) joined.add(s.join(' '));
    }
    for (const sentence of Object.values(CEC_LETTER_SENTENCES)) {
      expect(joined.has(sentence.join(' ')), sentence.join(' ')).toBe(false);
      joined.add(sentence.join(' '));
    }
  });
});

describe('review sentences', () => {
  it('has ≥ 6 sentences per template (how-many, o-clock, i-am)', () => {
    expect(Object.keys(CEC_REVIEW_SENTENCES).sort()).toEqual(['how-many', 'i-am', 'o-clock']);
    for (const sentences of Object.values(CEC_REVIEW_SENTENCES)) {
      expect(sentences.length).toBeGreaterThanOrEqual(6);
      for (const sentence of sentences) {
        expect(sentence.length).toBeGreaterThanOrEqual(3);
        expect(sentence.length).toBeLessThanOrEqual(4);
        expect(new Set(sentence).size).toBe(sentence.length);
        expect(sentence.some((w) => resolvesToBank(w))).toBe(true);
      }
    }
  });

  it('how-many and i-am blank the last word, one distinct blank per sentence', () => {
    for (const key of ['how-many', 'i-am'] as const) {
      const blanks = CEC_REVIEW_SENTENCES[key].map((s) => s[s.length - 1] as string);
      expect(new Set(blanks).size).toBe(CEC_REVIEW_SENTENCES[key].length);
      for (const blank of blanks) expect(resolvesToBank(blank), blank).toBe(true);
    }
  });

  it('o-clock blanks the number word and ends with o-clock', () => {
    const numbers = new Set<string>();
    for (const sentence of CEC_REVIEW_SENTENCES['o-clock']) {
      expect(sentence[sentence.length - 1]).toBe("o'clock");
      const number = sentence.find((w) =>
        [
          'one',
          'two',
          'three',
          'four',
          'five',
          'six',
          'seven',
          'eight',
          'nine',
          'ten',
          'eleven',
          'twelve',
        ].includes(w),
      );
      expect(number, sentence.join(' ')).toBeDefined();
      numbers.add(number as string);
    }
    expect(numbers.size).toBe(CEC_REVIEW_SENTENCES['o-clock'].length);
  });

  it('duplicates no sentence in any other bank', () => {
    const joined = new Set<string>();
    for (const sentences of Object.values(ENGLISH_PATTERN_SENTENCES)) {
      for (const s of sentences) joined.add(s.join(' '));
    }
    for (const sentence of Object.values(CEC_LETTER_SENTENCES)) {
      joined.add(sentence.join(' '));
    }
    for (const sentences of Object.values(CEC_REVIEW_SENTENCES)) {
      for (const sentence of sentences) {
        expect(joined.has(sentence.join(' ')), sentence.join(' ')).toBe(false);
        joined.add(sentence.join(' '));
      }
    }
  });
});
