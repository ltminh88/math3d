import { describe, expect, it } from 'vitest';
import { SEED_UNIT_1 } from './content/seed-unit-1';
import { isEnglishPack } from './english-pack-contract';
import { SYNTHETIC_PACK } from './fixtures/synthetic-pack';

describe('isEnglishPack', () => {
  it('accepts the synthetic fixture pack', () => {
    expect(isEnglishPack(SYNTHETIC_PACK)).toBe(true);
  });

  it('accepts the seed unit-1 items as a pack', () => {
    expect(isEnglishPack({ version: 1, stage: 1, items: SEED_UNIT_1.items })).toBe(true);
  });

  it('rejects non-objects, wrong versions and missing items', () => {
    expect(isEnglishPack(null)).toBe(false);
    expect(isEnglishPack('pack')).toBe(false);
    expect(isEnglishPack({})).toBe(false);
    expect(isEnglishPack({ version: 2, items: [] })).toBe(false);
    expect(isEnglishPack({ version: 1 })).toBe(false);
    expect(isEnglishPack({ version: 1, items: 'nope' })).toBe(false);
  });

  it('rejects an item with an unknown skill id, kind or source', () => {
    const base = {
      kind: 'letter-pick',
      skillId: 'en-letters-a-d',
      source: 'own',
      prompt: 'apple',
      choices: ['a', 'b'],
      answer: 'a',
    };
    expect(isEnglishPack({ version: 1, items: [{ ...base, skillId: 'en-nope' }] })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [{ ...base, kind: 'sing' }] })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [{ ...base, source: 'book' }] })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [{ ...base, answer: 'x' }] })).toBe(false);
  });

  it('rejects listen items whose choices miss the word, and fill items with a bad blank', () => {
    const listen = {
      kind: 'listen-pick-picture',
      skillId: 'en-words-a-d',
      source: 'own',
      word: 'cat',
      choices: [
        { word: 'dog', picture: '🐶' },
        { word: 'bird', picture: '🐦' },
      ],
    };
    expect(isEnglishPack({ version: 1, items: [listen] })).toBe(false);
    const fill = {
      kind: 'fill-pattern',
      skillId: 'en-pattern-this-is',
      source: 'own',
      sentence: ['This', 'is', 'a', 'cat'],
      blankIndex: 3,
      options: ['dog', 'bird'],
    };
    expect(isEnglishPack({ version: 1, items: [fill] })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [{ ...fill, options: ['cat'] }] })).toBe(false);
    expect(
      isEnglishPack({ version: 1, items: [{ ...fill, options: ['cat', 'dog'], blankIndex: 4 }] }),
    ).toBe(false);
  });

  it('rejects a bad stage and non-string images', () => {
    expect(isEnglishPack({ version: 1, stage: 50, items: [] })).toBe(false);
    expect(isEnglishPack({ version: 1, stage: 0, items: [] })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [], images: { a: 1 } })).toBe(false);
  });

  it('accepts an optional question on order-words and fill-pattern, rejects a bad one', () => {
    const order = {
      kind: 'order-words',
      skillId: 'en-pattern-what-is',
      source: 'own',
      words: ['It', 'is', 'a', 'cat'],
      question: 'What is this?',
    };
    expect(isEnglishPack({ version: 1, items: [order] })).toBe(true);
    expect(isEnglishPack({ version: 1, items: [{ ...order, question: 7 }] })).toBe(false);
    const fill = {
      kind: 'fill-pattern',
      skillId: 'en-pattern-what-is',
      source: 'own',
      sentence: ['It', 'is', 'a', 'cat'],
      blankIndex: 3,
      options: ['cat', 'dog'],
      question: 'What is that?',
    };
    expect(isEnglishPack({ version: 1, items: [fill] })).toBe(true);
    expect(isEnglishPack({ version: 1, items: [{ ...fill, question: null }] })).toBe(false);
  });

  it('validates items against the pack book (absent = cec)', () => {
    const lookItem = {
      kind: 'letter-pick',
      skillId: 'en-look-starter-numbers',
      source: 'own',
      prompt: 'one',
      choices: ['1', '2'],
      answer: '1',
    };
    const cecItem = {
      kind: 'letter-pick',
      skillId: 'en-letters-a-d',
      source: 'own',
      prompt: 'apple',
      choices: ['a', 'b'],
      answer: 'a',
    };
    expect(isEnglishPack({ version: 1, book: 'look', items: [lookItem] })).toBe(true);
    expect(isEnglishPack({ version: 1, book: 'look', items: [cecItem] })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [lookItem] })).toBe(false);
    expect(isEnglishPack({ version: 1, book: 'cec', items: [cecItem] })).toBe(true);
    expect(isEnglishPack({ version: 1, book: 'nope', items: [cecItem] })).toBe(false);
    expect(isEnglishPack({ version: 1, book: 'toString', items: [] })).toBe(false);
  });

  it('accepts the LOOK workbook book with LOOK skills and its own stage range', () => {
    const lookItem = {
      kind: 'letter-pick',
      skillId: 'en-look-starter-numbers',
      source: 'pack',
      prompt: 'one',
      choices: ['1', '2'],
      answer: '1',
    };
    const wb = { version: 1, book: 'look-wb', items: [lookItem] };
    expect(isEnglishPack(wb)).toBe(true);
    expect(isEnglishPack({ ...wb, stage: 21, images: { p1: 'data:image/webp;base64,AA' } })).toBe(
      true,
    );
    expect(isEnglishPack({ ...wb, stage: 22 })).toBe(false);
    expect(isEnglishPack({ ...wb, items: [{ ...lookItem, skillId: 'en-letters-a-d' }] })).toBe(
      false,
    );
  });

  it("checks itemStages: one stage per item, each within the pack's book", () => {
    const lookItem = {
      kind: 'letter-pick',
      skillId: 'en-look-starter-numbers',
      source: 'pack',
      prompt: 'zib',
      choices: ['z', 'w'],
      answer: 'z',
    };
    const wb = { version: 1, book: 'look-wb', items: [lookItem, lookItem] };
    expect(isEnglishPack({ ...wb, itemStages: [1, 21] })).toBe(true);
    expect(isEnglishPack({ ...wb, itemStages: [1, 22] })).toBe(false);
    expect(isEnglishPack({ ...wb, itemStages: [0, 2] })).toBe(false);
    expect(isEnglishPack({ ...wb, itemStages: [1.5, 2] })).toBe(false);
    expect(isEnglishPack({ ...wb, itemStages: [1] })).toBe(false);
    expect(isEnglishPack({ ...wb, itemStages: [1, 2, 3] })).toBe(false);
    expect(isEnglishPack({ ...wb, itemStages: ['1', 2] })).toBe(false);
    expect(isEnglishPack({ ...wb, itemStages: { 0: 1, 1: 2 } })).toBe(false);
    expect(isEnglishPack({ version: 1, items: [], itemStages: [] })).toBe(true);
  });
});
