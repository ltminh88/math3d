import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { WORD_SEARCH_GRID_SIZES } from '../../content/look-wb/look-wb-kind-support';
import { lookUnitWords } from '../../content/look-wb/look-wb-known-words';
import { lookAlike } from '../../content/look-wb/look-wb-look-alike-families';
import { LOOK_WB_STAGE_TABLE } from '../../content/look-wb/look-wb-stage-table';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import { WORD_SEARCH_WORDS } from '../../content/look-wb/look-wb-word-search-words';
import type { WordSearchItem } from '../../english-types';
import { generateItem } from '../item-generators';
import { isEnglishSkillPlannable, kindsForSkill } from '../item-planner';
import { strayWords } from '../word-search-grid';

const SKILL = 'en-lwb-word-search' as const;
const STAGES = Object.keys(WORD_SEARCH_GRID_SIZES).map(Number);

const make = (seed: number, stage: number): WordSearchItem =>
  generateItem(
    SKILL,
    'word-search',
    1,
    lookWbUnitForStage(stage),
    mulberry32(seed),
  ) as WordSearchItem;

/** The words of the review stage's own two lessons. */
const reviewWords = (stage: number): Set<string> =>
  new Set(
    (LOOK_WB_STAGE_TABLE.find((row) => row.stage === stage)?.wordUnits ?? []).flatMap((n) =>
      lookUnitWords(n).map((w) => w.word),
    ),
  );

describe('word-search generator', () => {
  it('the workbook skill makes word-search items only, never planned by Leitner', () => {
    expect(kindsForSkill(SKILL)).toEqual(['word-search']);
    expect(isEnglishSkillPlannable(SKILL)).toBe(false);
  });

  it('hides 4 words in a 6×6 grid on reviews 1–3 and 5 words in a 7×7 grid on reviews 4–6', () => {
    expect(WORD_SEARCH_GRID_SIZES).toEqual({ 4: 6, 7: 6, 10: 6, 13: 7, 16: 7, 19: 7 });
    for (const stage of STAGES) {
      const size = WORD_SEARCH_GRID_SIZES[stage] as number;
      for (let seed = 0; seed < 40; seed++) {
        const item = make(seed, stage);
        expect(item.rows).toHaveLength(size);
        expect(item.words).toHaveLength(size === 6 ? 4 : 5);
        expect(item.source).toBe('own');
        expect(item.skillId).toBe(SKILL);
      }
    }
  });

  it('hides only listed words: each from the review’s own lessons, with its own LOOK picture', () => {
    expect(Object.keys(WORD_SEARCH_WORDS).map(Number)).toEqual(STAGES);
    for (const stage of STAGES) {
      const taught = reviewWords(stage);
      const listed = WORD_SEARCH_WORDS[stage] ?? [];
      for (const word of listed) {
        expect(taught.has(word), `${word} @ ${stage}`).toBe(true);
        expect(word).toMatch(/^[a-z]{3,7}$/);
        expect(word.length).toBeLessThanOrEqual(WORD_SEARCH_GRID_SIZES[stage] as number);
      }
      for (let seed = 0; seed < 40; seed++) {
        const item = make(seed, stage);
        for (const { word, picture } of item.words) {
          expect(listed, `${word} @ ${stage}`).toContain(word);
          expect(picture).toBe(lookWordByName(word)?.picture);
        }
        expect(new Set(item.words.map((w) => w.picture)).size).toBe(item.words.length);
      }
    }
  });

  it('lists no action word and no picture that names something else', () => {
    const unclear = [
      'fly',
      'eat',
      'swim',
      'run',
      'sing',
      'talk',
      'walk',
      'head',
      'hair',
      'egg',
      'sand',
      'mask',
      'zoo',
      'park',
      'driver',
      'twins',
      'me',
      'glue',
      'water',
      'kitchen',
      'dance',
      'lamp',
      'bridge',
    ];
    for (const words of Object.values(WORD_SEARCH_WORDS)) {
      for (const word of unclear) expect(words).not.toContain(word);
    }
  });

  it('never hides two look-alike words, or a word inside another', () => {
    for (const stage of STAGES) {
      for (let seed = 0; seed < 40; seed++) {
        const words = make(seed, stage).words.map((w) => w.word);
        for (const a of words) {
          for (const b of words.filter((w) => w !== a)) {
            expect(lookAlike(a, b), `${a}/${b}`).toBe(false);
            const reversed = [...b].reverse().join('');
            expect(a.includes(b) || a.includes(reversed), `${b} in ${a}`).toBe(false);
          }
        }
      }
    }
  });

  it('each word sits where the item says, and the grid hides no stray word', () => {
    for (const stage of STAGES) {
      for (let seed = 0; seed < 40; seed++) {
        const item = make(seed, stage);
        for (const w of item.words) {
          const letters = [...w.word].map((_, i) =>
            w.across ? item.rows[w.row]?.[w.col + i] : item.rows[w.row + i]?.[w.col],
          );
          expect(letters.join('')).toBe(w.word);
        }
        expect(strayWords(item.rows, item.words)).toEqual([]);
      }
    }
  });

  it('never hides two buildings in one grid', () => {
    const buildings = ['school', 'shop', 'bank', 'museum', 'hospital', 'library', 'store'];
    for (const stage of STAGES) {
      for (let seed = 0; seed < 300; seed++) {
        const words = make(seed, stage).words.map((w) => w.word);
        expect(words.filter((w) => buildings.includes(w)).length, `${stage}/${seed}`).toBeLessThan(
          2,
        );
      }
    }
  });

  it('shows only pictures when every picture names its word by itself', () => {
    const needsWord = ['school', 'shop', 'bank', 'museum', 'arm', 'mouth'];
    let picturesOnly = 0;
    for (const stage of STAGES) {
      for (let seed = 0; seed < 300; seed++) {
        const item = make(seed, stage);
        if (item.showWords) continue;
        picturesOnly++;
        for (const { word } of item.words)
          expect(needsWord, `${stage}/${seed}`).not.toContain(word);
      }
    }
    expect(picturesOnly).toBeGreaterThan(500);
  });

  it('shows the word list in about half the items and pictures only in the rest', () => {
    const shown = Array.from({ length: 200 }, (_, seed) => make(seed, 4).showWords);
    const withWords = shown.filter(Boolean).length;
    expect(withWords).toBeGreaterThan(70);
    expect(withWords).toBeLessThan(130);
  });

  it('is deterministic per seed and varies across seeds', () => {
    for (const seed of [1, 7, 42]) expect(make(seed, 13)).toEqual(make(seed, 13));
    const distinct = new Set(Array.from({ length: 50 }, (_, i) => JSON.stringify(make(i, 4))));
    expect(distinct.size).toBe(50);
  });
});
