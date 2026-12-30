// The word table of stages 9–12: the stage totals, enough pictured words,
// at least three words for every rhyme the stage is new (with the written
// exceptions below), and every syllable learned by its stage, sound and
// unblocked. Pictures are emoji only in this push; drawings come later.
// The plan's words-stage-9-12.md is the same table in print.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BLOCKED_SYLLABLES, isBlockedSyllable } from './blocked-syllables';
import { HARD_TO_NAME_9_12 } from './hard-to-name-9-12';
import { learnedBy } from './learning-order';
import { STAGE_SOUNDS } from './stage-sounds';
import { isSoundSyllable, joinSyllable, splitSyllable } from './syllable';
import { canStandBeside } from './viet-pick';
import { STAGE1_WORDS, STAGE2_WORDS, STAGE3_WORDS, STAGE4_WORDS, type VietWord } from './words';
import { STAGE5_WORDS } from './words-stage5';
import { STAGE6_WORDS } from './words-stage6';
import { STAGE7_WORDS } from './words-stage7';
import { STAGE8_WORDS } from './words-stage8';
import { STAGE9_WORDS } from './words-stage9';
import { STAGE10_WORDS } from './words-stage10';
import { STAGE11_WORDS } from './words-stage11';
import { STAGE12_WORDS } from './words-stage12';

const STAGES: readonly (readonly [number, readonly VietWord[], number, number])[] = [
  [9, STAGE9_WORDS, 64, 24],
  [10, STAGE10_WORDS, 64, 36],
  [11, STAGE11_WORDS, 64, 27],
  [12, STAGE12_WORDS, 96, 36],
];

const EARLIER = [
  STAGE1_WORDS,
  STAGE2_WORDS,
  STAGE3_WORDS,
  STAGE4_WORDS,
  STAGE5_WORDS,
  STAGE6_WORDS,
  STAGE7_WORDS,
  STAGE8_WORDS,
];

// Rhymes with fewer than three everyday words a six-year-old says, written
// by hand with the reason instead of filling the count with rare words:
// ươu has hươu and hươu cao cổ, its third word is about drink; oam has
// ngoạm xương and nhoàm nhoàm, oăm has mỏ khoằm and hoắm, oăng has
// oăng oẳng and loằng ngoằng, and no third word of any is one a child
// says at home.
const RHYME_FLOOR: Readonly<Record<string, number>> = {
  '10:ươu': 2,
  '12:oam': 2,
  '12:oăm': 2,
  '12:oăng': 2,
};

// Whole everyday words a syllable of which only sounds like a blocked one
// in one region, each with its reason, checked by written letters instead:
// viết is the everyday word for writing, blocked only because v and gi are
// one first sound somewhere and its sound-alike is a killing word.
const BLOCKED_EXEMPT: Readonly<Record<string, string>> = {
  viết: 'v and gi are one first sound in one region',
};

const syllables = (word: string): string[] => word.split(' ');
const allWords = [...EARLIER.flat(), ...STAGES.flatMap(([, words]) => words)];

describe('the word table of stages 9 to 12', () => {
  it.each(STAGES)('stage %i has its words and pictures', (_stage, words, count, pictured) => {
    expect(words).toHaveLength(count);
    expect(new Set(words.map((word) => word.word)).size).toBe(count);
    const withPicture = words.filter((word) => word.picture);
    expect(withPicture.length).toBe(pictured);
    const pictures = withPicture.map((word) => word.picture);
    expect(new Set(pictures).size).toBe(pictures.length);
    // No drawing yet in this push: every picture is an emoji a child sees.
    for (const word of withPicture) expect(word.picture, word.word).not.toMatch(/^svg:/);
  });

  it('no word is repeated from an earlier stage', () => {
    const names = allWords.map((word) => word.word);
    expect(new Set(names).size).toBe(names.length);
  });

  it('every word is learned by its stage, sound and unblocked, with a phrase', () => {
    for (const [stage, words] of STAGES) {
      const known = learnedBy(stage);
      for (const entry of words) {
        const phrase = entry.phrase.split(' ');
        expect(phrase.length, entry.word).toBeGreaterThanOrEqual(2);
        expect(phrase.length, entry.word).toBeLessThanOrEqual(4);
        expect(phrase, entry.word).toContain(syllables(entry.word)[0]);
        for (const syllable of syllables(entry.word)) {
          const split = splitSyllable(syllable);
          expect(split, `${stage}: ${entry.word}`).toBeDefined();
          if (!split) continue;
          expect(known.initials.has(split.initial), `${stage}: ${entry.word}`).toBe(true);
          expect(known.rhymes.has(split.rhyme), `${stage}: ${entry.word}`).toBe(true);
          expect(isSoundSyllable(syllable), `${stage}: ${entry.word}`).toBe(true);
          // Written the way the book writes it: joining the three parts
          // gives the syllable back, tone on the main vowel.
          expect(joinSyllable(split.initial, split.rhyme, split.tone), entry.word).toBe(syllable);
          if (entry.word in BLOCKED_EXEMPT)
            expect(BLOCKED_SYLLABLES.has(syllable), `${stage}: ${entry.word}`).toBe(false);
          else expect(isBlockedSyllable(syllable), `${stage}: ${entry.word}`).toBe(false);
        }
      }
    }
  });

  it('every rhyme new to a stage stands in at least three of its words', () => {
    for (const [stage, words] of STAGES) {
      const fresh = STAGE_SOUNDS[stage - 1]?.rhymes ?? [];
      for (const rhyme of fresh) {
        const carrying = words.filter((entry) =>
          syllables(entry.word).some((syllable) => splitSyllable(syllable)?.rhyme === rhyme),
        );
        const floor = RHYME_FLOOR[`${stage}:${rhyme}`] ?? 3;
        expect(carrying.length, `stage ${stage} rhyme ${rhyme}`).toBeGreaterThanOrEqual(floor);
      }
    }
  });

  it('alsoCalled names only table words, and never stands beside its picture', () => {
    const byWord = new Map(allWords.map((word) => [word.word, word]));
    for (const [, words] of STAGES)
      for (const entry of words)
        for (const name of entry.alsoCalled ?? []) {
          const other = byWord.get(name);
          expect(other, `${entry.word} / ${name}`).toBeDefined();
          if (!other) continue;
          expect(canStandBeside(entry, other), `${entry.word} / ${name}`).toBe(false);
          expect(canStandBeside(other, entry), `${name} / ${entry.word}`).toBe(false);
        }
  });

  it('no picture of stages 9 to 12 is shared with any word of stages 1 to 12', () => {
    for (const [, words] of STAGES)
      for (const entry of words) {
        if (!entry.picture) continue;
        const sharing = allWords.filter((word) => word.picture === entry.picture);
        expect(
          sharing.map((word) => word.word),
          entry.word,
        ).toEqual([entry.word]);
      }
  });

  it('every word of stages 9 to 11 carries a rhyme new to its stage', () => {
    for (const [stage, words] of STAGES.slice(0, 3)) {
      const fresh = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);
      for (const entry of words)
        expect(
          syllables(entry.word).some((syllable) => fresh.has(splitSyllable(syllable)?.rhyme ?? '')),
          `${stage}: ${entry.word}`,
        ).toBe(true);
    }
  });

  it('the hard-to-name pictured words are exactly the settled nine', () => {
    expect([...HARD_TO_NAME_9_12].sort()).toEqual(
      [
        'yêu',
        'tạm biệt',
        'dây điện',
        'máy chiếu',
        'siêu thị',
        'đám cưới',
        'khoẻ',
        'ảo thuật',
        'mĩ thuật',
      ].sort(),
    );
    const pictured = new Set(
      STAGES.flatMap(([, words]) => words.filter((word) => word.picture).map((word) => word.word)),
    );
    for (const word of HARD_TO_NAME_9_12) expect(pictured.has(word), word).toBe(true);
  });

  it('words-stage-9-12.md prints the same table', () => {
    const printed = readFileSync('plans/261229-1400-vietnamese-grade1/words-stage-9-12.md', 'utf8');
    for (const [stage, words] of STAGES)
      for (const entry of words)
        expect(printed, entry.word).toContain(`| ${stage} | ${entry.word} | ${entry.phrase} |`);
  });
});
