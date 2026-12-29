// The word table of stages 1–4: everyday words a six-year-old says or hears, each with a
// phrase it lives in, enough pictured words, and at least half of each stage carrying a sound
// that stage is new. The plan's words-stage-1-4.md is the same table in print.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { STAGE_SOUNDS } from './stage-sounds';
import { isSoundSyllable, splitSyllable } from './syllable';
import { STAGE1_WORDS, STAGE2_WORDS, STAGE3_WORDS, STAGE4_WORDS, type VietWord } from './words';

const STAGES: readonly (readonly [number, readonly VietWord[], number, number])[] = [
  [1, STAGE1_WORDS, 60, 27],
  [2, STAGE2_WORDS, 64, 17],
  [3, STAGE3_WORDS, 72, 32],
  [4, STAGE4_WORDS, 40, 36],
];

// The settled picture list, written by hand: stage 2 also uses stage 1 pictures, so the
// pictures usable there are 27 + 17, past the 28 of the plan.
const SETTLED_PICTURES: Readonly<Record<number, readonly (readonly [string, string])[]>> = {
  1: [
    ['cá', '🐟'],
    ['bé', '👶'],
    ['khỉ', '🐵'],
    ['chó', '🐶'],
    ['dê', '🐐'],
    ['lá', '🍃'],
    ['bà', '👵'],
    ['bố', '👨'],
    ['bò', '🐄'],
    ['cờ', '🚩'],
    ['đá', '🪨'],
    ['hồ', '🏞️'],
    ['lê', '🍐'],
    ['ô', '☂️'],
    ['cô', '👩‍🏫'],
    ['hổ', '🐯'],
    ['bơ', '🥑'],
    ['đi', '🚶'],
    ['hề', '🤡'],
    ['cú', '🦉'],
    ['cà', '🍆'],
    ['bí', '🎃'],
    ['dế', '🦗'],
    ['đỏ', '🔴'],
    ['chữ', '🔤'],
    ['ba', '3️⃣'],
    ['chỉ', '🧵'],
  ],
  2: [
    ['gà', '🐔'],
    ['ghế', '🪑'],
    ['nhà', '🏠'],
    ['ngô', '🌽'],
    ['mẹ', '👩'],
    ['mì', '🍜'],
    ['nơ', '🎀'],
    ['mũ', '🧢'],
    ['nho', '🍇'],
    ['ngủ', '😴'],
    ['gió', '🌬️'],
    ['giỏ', '🧺'],
    ['gỗ', '🪵'],
    ['nghe', '🎧'],
    ['nổ', '💥'],
    ['già', '👴'],
    ['nghĩ', '🤔'],
  ],
  3: [
    ['vở', '📓'],
    ['tủ', '🗄️'],
    ['ngựa', '🐴'],
    ['thỏ', '🐰'],
    ['sữa', '🥛'],
    ['cua', '🦀'],
    ['xô', '🪣'],
    ['dừa', '🥥'],
    ['dứa', '🍍'],
    ['dưa', '🍉'],
    ['đũa', '🥢'],
    ['búa', '🔨'],
    ['chìa', '🔑'],
    ['cưa', '🪚'],
    ['múa', '💃'],
    ['ví', '👛'],
    ['vua', '👑'],
    ['mưa', '🌧️'],
    ['rùa', '🐢'],
    ['thìa', '🥄'],
    ['trà', '🍵'],
    ['xe', '🚗'],
    ['cửa', '🚪'],
    ['lửa', '🔥'],
    ['đĩa', '🍽️'],
    ['lúa', '🌾'],
    ['phở', '🍲'],
    ['thư', '✉️'],
    ['vé', '🎫'],
    ['quà', '🎁'],
    ['thợ', '👷'],
    ['sò', '🦪'],
  ],
  4: [
    ['lá khô', '🍂'],
    ['cà chua', '🍅'],
    ['cửa sổ', '🪟'],
    ['cà phê', '☕'],
    ['ba lô', '🎒'],
    ['bí đỏ', '🎃'],
    ['sư tử', '🦁'],
    ['hà mã', '🦛'],
    ['ô tô', '🚙'],
    ['ca sĩ', '🧑‍🎤'],
    ['đi bộ', '🚶'],
    ['vỏ sò', '🐚'],
    ['chú hề', '🤡'],
    ['nhà ga', '🚉'],
    ['trà sữa', '🧋'],
    ['y tá', 'svg:nurse'],
    ['sữa chua', 'svg:yogurt'],
    ['hồ cá', '🏞️🐟'],
    ['cửa nhà', '🚪🏠'],
    ['bố mẹ', '👨👩'],
    ['mẹ bé', '👩👶'],
    ['chị bé', '👧👶'],
    ['phở bò', '🍲🐄'],
    ['phở gà', '🍲🐔'],
    ['mì gà', '🍜🐔'],
    ['nhà lá', '🏠🍃'],
    ['nhà gỗ', '🏠🪵'],
    ['ghế gỗ', '🪑🪵'],
    ['ghế đá', '🪑🪨'],
    ['cưa gỗ', '🪚🪵'],
    ['cá kho', '🐟🍲'],
    ['sữa bò', '🥛🐄'],
    ['sữa dê', '🥛🐐'],
    ['trà đá', '🍵🧊'],
    ['giỏ nho', '🧺🍇'],
    ['mưa gió', '🌧️🌬️'],
  ],
};

const syllables = (word: string): string[] => word.split(' ');

describe('the word table of stages 1 to 4', () => {
  it.each(STAGES)('stage %i has its words and its pictures', (_stage, words, count, pictures) => {
    expect(words).toHaveLength(count);
    expect(words.filter((word) => word.picture)).toHaveLength(pictures);
    expect(new Set(words.map((word) => word.word)).size).toBe(count);
  });

  it('no word is repeated from an earlier stage', () => {
    const all = STAGES.flatMap(([, words]) => words.map((word) => word.word));
    expect(new Set(all).size).toBe(all.length);
  });

  it('every word is everyday, learned by its stage, sound and unblocked, with a phrase', () => {
    for (const [stage, words] of STAGES) {
      const known = learnedBy(stage);
      for (const entry of words) {
        expect(entry.phrase.split(' '), entry.word).toContain(syllables(entry.word)[0]);
        for (const syllable of syllables(entry.word)) {
          const split = splitSyllable(syllable);
          expect(split, `${stage}: ${entry.word}`).toBeDefined();
          if (!split) continue;
          expect(known.initials.has(split.initial), `${stage}: ${entry.word}`).toBe(true);
          expect(known.rhymes.has(split.rhyme), `${stage}: ${entry.word}`).toBe(true);
          expect(isSoundSyllable(syllable), `${stage}: ${entry.word}`).toBe(true);
          expect(isBlockedSyllable(syllable), `${stage}: ${entry.word}`).toBe(false);
        }
      }
    }
  });

  it('stage 4 words are two syllables, the others one', () => {
    for (const [stage, words] of STAGES)
      for (const entry of words)
        expect(syllables(entry.word), entry.word).toHaveLength(stage === 4 ? 2 : 1);
  });

  it('at least half of stages 1 to 3 carry a sound new to that stage', () => {
    for (const [stage, words] of STAGES.slice(0, 3)) {
      const fresh = STAGE_SOUNDS[stage - 1] as (typeof STAGE_SOUNDS)[number];
      const carrying = words.filter((entry) =>
        syllables(entry.word).some((syllable) => {
          const split = splitSyllable(syllable);
          return (
            split && (fresh.initials.includes(split.initial) || fresh.rhymes.includes(split.rhyme))
          );
        }),
      );
      expect(carrying.length, `stage ${stage}`).toBeGreaterThanOrEqual(words.length / 2);
    }
  });

  it('a picture that can be called two ways says so in its own column', () => {
    const byWord = new Map(STAGES.flatMap(([, words]) => words.map((w) => [w.word, w])));
    for (const word of ['bố', 'ba', 'mẹ', 'cô', 'ô', 'mì', 'phở'])
      expect(byWord.get(word)?.alsoCalled?.length, word).toBeGreaterThan(0);
  });

  it('the pictures are exactly the settled list, none beside two words of one stage', () => {
    for (const [stage, words] of STAGES) {
      const pictured = words.filter((word) => word.picture);
      expect(pictured.map((word) => [word.word, word.picture]).sort(), `stage ${stage}`).toEqual(
        [...(SETTLED_PICTURES[stage] ?? [])].sort(),
      );
      const pictures = pictured.map((word) => word.picture);
      expect(new Set(pictures).size, `stage ${stage}`).toBe(pictures.length);
      for (const picture of pictures)
        for (const banned of ['🪺', '🫘', '🐦‍⬛']) expect(picture).not.toContain(banned);
    }
    // Stage 2 pictures usable: its own 17 plus stage 1's 27.
    expect(STAGE1_WORDS.filter((w) => w.picture).length + 17).toBeGreaterThanOrEqual(28);
  });

  it('words-stage-1-4.md prints the same table', () => {
    const printed = readFileSync('plans/261229-1400-vietnamese-grade1/words-stage-1-4.md', 'utf8');
    for (const [stage, words] of STAGES)
      for (const entry of words)
        expect(printed, entry.word).toContain(`| ${stage} | ${entry.word} | ${entry.phrase} |`);
  });
});
