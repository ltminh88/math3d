import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { LOOK_PATTERN_SENTENCE_LIST } from '../../content/look/look-patterns';
import { LOOK_WORD_BANK, lookWordByName } from '../../content/look/look-units';
import { lookWbKnownWords } from '../../content/look-wb/look-wb-known-words';
import {
  CVC_SPELL_FROM_STAGE,
  CVC_SPELL_WORDS,
  SPELL_WORDS,
} from '../../content/look-wb/look-wb-spell-words';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import { ENGLISH_WORD_BANK } from '../../content/word-bank';
import type { OrderWordsItem } from '../../english-types';
import { checkAnswer } from '../answer-check';
import { englishWrongFeedback } from '../english-wrong-feedback';
import { generateItem } from '../item-generators';

const SKILL = 'en-lwb-spell' as const;

function spellAt(stage: number, seed: number): OrderWordsItem {
  const item = generateItem(SKILL, 'order-words', 1, lookWbUnitForStage(stage), mulberry32(seed));
  if (item.kind !== 'order-words') throw new Error(`unexpected kind ${item.kind}`);
  return item;
}

const sorted = (letters: string): string => [...letters].sort().join('');

/** Every one-word entry of either word bank, and every word of the LOOK pattern sentences. */
const REAL_WORDS = [
  ...new Set(
    [
      ...[...LOOK_WORD_BANK, ...ENGLISH_WORD_BANK].map((w) => w.word),
      ...LOOK_PATTERN_SENTENCE_LIST.flatMap((s) => s.words),
    ].map((w) => w.toLowerCase()),
  ),
].filter((w) => /^[a-z]+$/.test(w));

/** True when `word` can be laid from the tile letters (each tile once). */
function formable(word: string, tiles: readonly string[]): boolean {
  const left = [...tiles];
  for (const letter of word) {
    const at = left.indexOf(letter);
    if (at < 0) return false;
    left.splice(at, 1);
  }
  return true;
}

describe('spelling words (content)', () => {
  it('are LOOK words of 3–5 lower-case letters with a picture', () => {
    for (const word of SPELL_WORDS) {
      expect(word).toMatch(/^[a-z]{3,5}$/);
      expect(lookWordByName(word)?.picture, word).toBeTruthy();
    }
    expect(new Set(SPELL_WORDS).size).toBe(SPELL_WORDS.length);
  });

  it('the CVC list holds only consonant–vowel–consonant words', () => {
    for (const word of CVC_SPELL_WORDS) expect(word).toMatch(/^[^aeiou][aeiou][^aeiouy]$/);
  });

  it('no spelling word is an anagram of another real bank word', () => {
    for (const word of SPELL_WORDS) {
      const others = REAL_WORDS.filter((w) => w !== word && w.length === word.length);
      expect(
        others.filter((w) => sorted(w) === sorted(word)),
        word,
      ).toEqual([]);
    }
  });
});

describe('spelling generator', () => {
  it('is deterministic per seed and varies across seeds', () => {
    expect(spellAt(8, 5)).toEqual(spellAt(8, 5));
    const words = new Set(Array.from({ length: 40 }, (_, s) => spellAt(8, s).words.join('')));
    expect(words.size).toBeGreaterThan(5);
  });

  it('lays the word as lower-case letter tiles with its bank picture', () => {
    for (let seed = 0; seed < 60; seed++) {
      const item = spellAt(9, seed);
      const word = item.words.join('');
      expect(item.skillId).toBe(SKILL);
      expect(item.words.every((l) => /^[a-z]$/.test(l))).toBe(true);
      expect(word.length).toBeGreaterThanOrEqual(3);
      expect(word.length).toBeLessThanOrEqual(5);
      expect(item.picture).toBe(lookWordByName(word)?.picture);
      expect(item.question).toBeUndefined();
    }
  });

  it('spells only words the stage has taught, and only CVC words from lesson 7 on', () => {
    for (let stage = 1; stage <= 21; stage++) {
      const known = lookWbKnownWords(stage);
      for (let seed = 0; seed < 40; seed++) {
        const word = spellAt(stage, seed).words.join('');
        expect(known.has(word), `stage ${stage}: ${word}`).toBe(true);
        if (stage >= CVC_SPELL_FROM_STAGE) expect(CVC_SPELL_WORDS).toContain(word);
      }
    }
    const early = new Set(Array.from({ length: 80 }, (_, s) => spellAt(9, s).words.join('')));
    expect([...early].some((w) => !CVC_SPELL_WORDS.includes(w))).toBe(true);
  });

  it('has two forms: the word letters alone, or with one extra letter that spells nothing else', () => {
    let plain = 0;
    let extra = 0;
    for (let stage = 1; stage <= 21; stage++) {
      for (let seed = 0; seed < 30; seed++) {
        const item = spellAt(stage, seed);
        const word = item.words.join('');
        const tiles = [...item.words, ...(item.extraTiles ?? [])];
        if (!item.extraTiles) {
          plain += 1;
          continue;
        }
        extra += 1;
        expect(item.extraTiles).toHaveLength(1);
        expect(item.extraTiles[0]).toMatch(/^[a-z]$/);
        const rivals = REAL_WORDS.filter(
          (w) => w !== word && w.length === word.length && formable(w, tiles),
        );
        expect(rivals, `${word} + ${item.extraTiles[0]}`).toEqual([]);
      }
    }
    expect(plain).toBeGreaterThan(0);
    expect(extra).toBeGreaterThan(0);
  });
});

describe('spelling grading', () => {
  const ball: OrderWordsItem = {
    kind: 'order-words',
    skillId: SKILL,
    source: 'own',
    words: ['b', 'a', 'l', 'l'],
    picture: '⚽',
  };

  it('a word with a repeated letter is right whichever "l" tile went where', () => {
    expect(checkAnswer(ball, { kind: 'order-words', words: ['b', 'a', 'l', 'l'] })).toEqual({
      correct: true,
      wrongPickIndex: null,
    });
    expect(checkAnswer(ball, { kind: 'order-words', words: ['b', 'l', 'a', 'l'] })).toEqual({
      correct: false,
      wrongPickIndex: 1,
    });
    expect(checkAnswer(ball, { kind: 'order-words', words: ['b', 'a', 'l'] }).correct).toBe(false);
  });

  it('a wrong spelling gets the letters line, a wrong sentence keeps the words line', () => {
    expect(englishWrongFeedback(ball)).toBe('wrongSpell');
    expect(englishWrongFeedback({ ...ball, skillId: 'en-look-u2-pattern' })).toBe('wrongOrder');
  });
});
