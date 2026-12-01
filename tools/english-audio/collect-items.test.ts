// RED-first: the clip collector must enumerate every text the English run can
// speak (words, letter names, pattern sentences, what-is Q+A combos), in a
// deterministic order, with no duplicates. The seed list is the fixed step-1
// subset (R74 step 1): 12 words + 5 letters + 4 sentences.
import { describe, expect, it } from 'vitest';
import { LOOK_WORD_BANK } from '../../src/english/content/look/look-units';
import { ENGLISH_WORD_BANK } from '../../src/english/content/word-bank';
import { collectClipTexts, collectLookClipTexts, SEED_TEXTS } from './collect-items';
import { SEED_TEXTS as MJS_SEED_TEXTS } from './generate-clips.mjs';

describe('collectLookClipTexts', () => {
  it('covers every Look bank word once, in bank order, then the phonics-only words', () => {
    const texts = collectLookClipTexts();
    const words = texts.filter((t) => t.kind === 'word' && !t.text.includes('_'));
    // Bank 228 (175 + 53 in 2B) + 25 phonics-only words: 28 before 2B, minus
    // cat, rabbit and umbrella, which joined the bank in 2B.
    expect(words).toHaveLength(228 + 25);
    expect(words.map((w) => w.text).slice(0, 228)).toEqual(LOOK_WORD_BANK.map((w) => w.word));
    expect(words.map((w) => w.text).slice(0, 10)).toEqual([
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
    ]);
  });

  it('includes the phonics key words missing from the bank', () => {
    const texts = new Set(collectLookClipTexts().map((t) => t.text));
    for (const word of ['x-ray', 'yo-yo', 'octopus', 'queen', 'umbrella', 'zebra', 'lion']) {
      expect(texts.has(word)).toBe(true);
    }
  });

  it('includes the 25 short-vowel skeletons once', () => {
    const skeletons = collectLookClipTexts().filter((t) => t.text.includes('_'));
    expect(skeletons).toHaveLength(25);
    expect(skeletons.map((s) => s.text)).toContain('c_t');
    expect(skeletons.map((s) => s.text)).toContain('b_g');
    expect(skeletons.map((s) => s.text)).toContain('f_sh');
  });

  it('covers all 72 pattern sentences as question + sentence', () => {
    const sentences = collectLookClipTexts().filter((t) => t.kind === 'sentence');
    expect(sentences).toHaveLength(72);
    expect(sentences.map((s) => s.text)).toContain("What's this? It's a pen");
    expect(sentences.map((s) => s.text)).toContain('Whose toy is this? This is my ball');
    expect(sentences.map((s) => s.text)).toContain("What are we doing? Let's play soccer");
    expect(sentences.map((s) => s.text)).not.toContain("It's a pen");
  });

  it('has no duplicate texts and is deterministic', () => {
    const texts = collectLookClipTexts().map((t) => t.text);
    expect(new Set(texts).size).toBe(texts.length);
    expect(collectLookClipTexts()).toEqual(collectLookClipTexts());
  });

  it('marks nothing as seed (the seed list is the CEC step-1 subset)', () => {
    expect(collectLookClipTexts().some((t) => t.seed)).toBe(false);
  });
});

describe('collectClipTexts', () => {
  it('covers every bank word once', () => {
    const texts = collectClipTexts();
    const words = texts.filter((t) => t.kind === 'word');
    expect(words).toHaveLength(ENGLISH_WORD_BANK.length);
    expect(words.map((w) => w.text)).toEqual(ENGLISH_WORD_BANK.map((w) => w.word));
  });

  it('covers all 26 letters once', () => {
    const texts = collectClipTexts();
    const letters = texts.filter((t) => t.kind === 'letter');
    expect(letters.map((l) => l.text)).toEqual('abcdefghijklmnopqrstuvwxyz'.split(''));
  });

  it('covers all 42 pattern sentences plus 6 what-is Q+A combos', () => {
    const texts = collectClipTexts();
    const sentences = texts.filter((t) => t.kind === 'sentence');
    expect(sentences).toHaveLength(42 + 6);
    expect(sentences.map((s) => s.text)).toContain('This is a cat');
    expect(sentences.map((s) => s.text)).toContain('What is this? It is a cat');
    expect(sentences.map((s) => s.text)).toContain('What is that? It is a dog');
    expect(sentences.map((s) => s.text)).toContain('My favourite colour is red');
  });

  it('has no duplicate texts', () => {
    const texts = collectClipTexts().map((t) => t.text);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it('is deterministic', () => {
    expect(collectClipTexts()).toEqual(collectClipTexts());
  });
});

describe('SEED_TEXTS', () => {
  it('is 12 words + 5 letters + 4 sentences, all present in the full list', () => {
    expect(SEED_TEXTS).toHaveLength(12 + 5 + 4);
    const all = new Set(collectClipTexts().map((t) => t.text));
    for (const seed of SEED_TEXTS) expect(all.has(seed)).toBe(true);
  });

  it('matches the generator script list (single source: seed.json)', () => {
    expect(SEED_TEXTS).toEqual(MJS_SEED_TEXTS);
  });
});
