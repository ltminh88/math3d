// RED-first: the clip collector must enumerate every text the English run can
// speak (words, letter names, pattern sentences, what-is Q+A combos), in a
// deterministic order, with no duplicates. The seed list is the fixed step-1
// subset (R74 step 1): 12 words + 5 letters + 4 sentences.
import { describe, expect, it } from 'vitest';
import { CEC_LETTER_SENTENCES } from '../../src/english/content/cec-letter-sentences';
import { CEC_MORE_LETTER_SENTENCES } from '../../src/english/content/cec-more-letter-sentences';
import { CEC_REVIEW_SENTENCES } from '../../src/english/content/cec-review-sentences';
import { LOOK_WORD_BANK } from '../../src/english/content/look/look-units';
import { ENGLISH_PATTERN_SENTENCES } from '../../src/english/content/patterns';
import { ENGLISH_WORD_BANK } from '../../src/english/content/word-bank';
import { collectClipTexts, collectLookClipTexts, SEED_TEXTS } from './collect-items';
import { SEED_TEXTS as MJS_SEED_TEXTS } from './generate-clips.mjs';

describe('collectLookClipTexts', () => {
  it('covers every Look bank word once, in bank order, then the phonics-only words', () => {
    const texts = collectLookClipTexts();
    const words = texts.filter((t) => t.kind === 'word' && !t.text.includes('_'));
    // Bank 264 (228 + 36 in R226: 24 key + 12 reading-extra new-unique;
    // friend and museum were already in the bank) + 23 phonics-only
    // words: 25 before R226, minus bat and bed, which joined the bank.
    expect(words).toHaveLength(264 + 23);
    expect(words.map((w) => w.text).slice(0, 264)).toEqual(LOOK_WORD_BANK.map((w) => w.word));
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

  it('covers all 126 pattern sentences as question + sentence, plus the Phase 4 question sentences, reading lines and prompts', () => {
    const sentences = collectLookClipTexts().filter((t) => t.kind === 'sentence');
    // 126 pattern + 135 question-form (96 + 3 Starter age questions + 36
    // new U7–U12) + 67 reading lines + 48 reading prompts, minus 9 prompts
    // that repeat verbatim across texts ("What is big?" ×5, "What do I
    // like?" ×6 — one clip each). Then the sentences items build at play
    // time: 180 bare listen sentences, and 1084 distinct workbook sentences
    // (507 + 46 color-by-text + 30 case-pair prompts and hints:
    // 15 letters × prompt + hint, + 41 extra-book own-written sentences
    // for stages 21–24, + 125 for stages 25–38, + 170 for stages 39–57,
    // + 80 for stages 11–20, + 62 for stages 1–10, + 4 for stages
    // 9, 14, 19 and 20, + 3 net from stage 11–20 sentence fixes,
    // + 9 net from block 2 and 3 sentence fixes, + 2 net from stage
    // 3–10 sentence fixes, + 5 net from same-stage sentence fixes) of
    // which 28 are already listed (reading lines,
    // picture-fill prompts).
    expect(sentences).toHaveLength(126 + 135 + 67 + 48 - 9 + 180 + 1084 - 28 + 271 + 676 + 171);
    for (const text of [
      'Can you run?',
      'There are two rulers.',
      'I open my lunchbox.',
      'First I play in the garden, then I take a bath.',
    ]) {
      expect(sentences.map((s) => s.text)).toContain(text);
    }
    expect(sentences.map((s) => s.text)).toContain("What's this? It's a pen");
    expect(sentences.map((s) => s.text)).toContain('Whose toy is this? This is my ball');
    expect(sentences.map((s) => s.text)).toContain("What are we doing? Let's play soccer");
    expect(sentences.map((s) => s.text)).not.toContain("It's a pen");
    expect(sentences.map((s) => s.text)).toContain('Yes, it is. Is it a pen');
    expect(sentences.map((s) => s.text)).toContain('This is my bag.');
    expect(sentences.map((s) => s.text)).toContain('What color is the bag?');
    expect(sentences.filter((s) => s.text === 'What do I like?')).toHaveLength(1);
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

  it('covers every pattern sentence plus every what-is Q+A combo, plus the Phase 4 letter and review sentences', () => {
    const texts = collectClipTexts();
    const sentences = texts.filter((t) => t.kind === 'sentence');
    const patternTexts = Object.values(ENGLISH_PATTERN_SENTENCES).flatMap((bank) =>
      bank.map((words) => words.join(' ')),
    );
    const whatIsTexts = ENGLISH_PATTERN_SENTENCES['what-is'].map(
      (words, index) => `${index % 2 === 0 ? 'What is this?' : 'What is that?'} ${words.join(' ')}`,
    );
    const letterTexts = [
      ...Object.values(CEC_LETTER_SENTENCES),
      ...Object.values(CEC_MORE_LETTER_SENTENCES).flat(),
    ].map((words) => words.join(' '));
    const reviewTexts = Object.values(CEC_REVIEW_SENTENCES).flatMap((bank) =>
      bank.map((words) => words.join(' ')),
    );
    const expected = [...patternTexts, ...whatIsTexts, ...letterTexts, ...reviewTexts];
    expect(sentences).toHaveLength(expected.length);
    expect(new Set(sentences.map((s) => s.text))).toEqual(new Set(expected));
    expect(patternTexts.length).toBeGreaterThanOrEqual(63);
    expect(reviewTexts.length).toBeGreaterThanOrEqual(18);
    expect(sentences.map((s) => s.text)).toContain('This is a cat');
    expect(sentences.map((s) => s.text)).toContain('What is this? It is a cat');
    expect(sentences.map((s) => s.text)).toContain('What is that? It is a dog');
    expect(sentences.map((s) => s.text)).toContain('My favourite colour is red');
    expect(sentences.map((s) => s.text)).toContain('The ant likes apples');
    expect(sentences.map((s) => s.text)).toContain('How many cats');
    expect(sentences.map((s) => s.text)).toContain("It is two o'clock");
    expect(sentences.map((s) => s.text)).toContain('I am happy');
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
