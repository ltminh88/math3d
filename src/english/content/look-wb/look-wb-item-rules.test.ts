import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { generateItem } from '../../engine/item-generators';
import { LOOK_READING_TEXTS } from '../look/look-reading-texts';
import { lookWbFirstLetterPool } from './look-wb-clear-pictures';
import { lookWbReadings } from './look-wb-item-rules';
import { lookUnitWords, lookWbKnownWords } from './look-wb-known-words';
import { lookAlike } from './look-wb-look-alike-families';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';
import { lookWbUnitForStage } from './look-wb-units';

const FIRST_LETTER_STAGES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 16, 19];

describe('workbook rules for the shared LOOK generators', () => {
  it('a first-letter round draws at least 4 taught words, none whose picture could be another', () => {
    for (const stage of FIRST_LETTER_STAGES) {
      const pool = lookWbFirstLetterPool(lookWbUnitForStage(stage));
      const known = lookWbKnownWords(stage);
      expect(pool.length, `stage ${stage}`).toBeGreaterThanOrEqual(4);
      for (const word of pool) {
        expect(known.has(word.word), `${word.word} @ ${stage}`).toBe(true);
        expect(word.word).toMatch(/^[a-z]+$/);
      }
      for (const [i, a] of pool.entries()) {
        for (const b of pool.slice(i + 1)) {
          expect(lookAlike(a.word, b.word), `${a.word}/${b.word}`).toBe(false);
          expect(a.picture, `${a.word}/${b.word}`).not.toBe(b.picture);
        }
      }
    }
    const u1 = lookWbFirstLetterPool(lookWbUnitForStage(2)).map((w) => w.word);
    expect(u1).toContain('ruler');
    expect(u1).not.toContain('pen');
    expect(u1).not.toContain('book');
    const u7 = lookWbFirstLetterPool(lookWbUnitForStage(11)).map((w) => w.word);
    expect(u7).not.toContain('zoo');
    expect(u7).not.toContain('park');
  });

  it('a first-letter round drills its own unit first, topping up to 4 with earlier words', () => {
    const own = (stage: number): Set<string> => {
      const row = LOOK_WB_STAGE_TABLE.find((r) => r.stage === stage);
      return new Set((row?.wordUnits ?? []).flatMap((n) => lookUnitWords(n).map((w) => w.word)));
    };
    /** Share of 500 generated first-letter items that show one of the stage's own words. */
    const ownShare = (stage: number): number => {
      const unit = lookWbUnitForStage(stage);
      let hits = 0;
      for (let seed = 0; seed < 500; seed++) {
        const item = generateItem(
          'en-look-phonics-initial',
          'letter-pick',
          1,
          unit,
          mulberry32(seed),
        );
        if (item.kind === 'letter-pick' && own(stage).has(item.prompt)) hits++;
      }
      return hits / 500;
    };
    const u3 = lookWbFirstLetterPool(lookWbUnitForStage(5)).map((w) => w.word);
    expect(u3).toEqual(['museum', 'dinosaur', 'doll', 'robot']);
    const u4 = lookWbFirstLetterPool(lookWbUnitForStage(6)).map((w) => w.word);
    expect(u4).toEqual(['baby', 'museum', 'dinosaur', 'doll']);
    expect(ownShare(5)).toBeGreaterThan(0.4);
    // U4 has one clearly pictured word of its own (baby): a quarter is its realistic floor.
    expect(ownShare(6)).toBeGreaterThan(0.18);
    // Review 2 (U3 + U4) has three of its own: museum, dinosaur, baby.
    expect(ownShare(7)).toBeGreaterThan(0.65);
    for (const stage of FIRST_LETTER_STAGES.filter((s) => s < 5 || s > 7)) {
      expect(ownShare(stage), `stage ${stage}`).toBe(1);
    }
    for (const stage of FIRST_LETTER_STAGES) {
      expect(lookWbFirstLetterPool(lookWbUnitForStage(stage)).map((w) => w.word)).not.toContain(
        'classmate',
      );
    }
  });

  it('a review stage reads only texts of the units it reviews', () => {
    for (const row of LOOK_WB_STAGE_TABLE.filter((r) => r.kind === 'review')) {
      for (const reading of lookWbReadings(lookWbUnitForStage(row.stage))) {
        const unit = LOOK_READING_TEXTS.find((t) => t.lines === reading.lines)?.unit;
        expect(row.wordUnits, `stage ${row.stage}: ${reading.lines.join(' ')}`).toContain(unit);
      }
    }
  });

  it('a review reads its own units’ texts, three choices each, never "What do I like?"', () => {
    const units = (stage: number) =>
      lookWbReadings(lookWbUnitForStage(stage)).map(
        (r) => LOOK_READING_TEXTS.find((t) => t.lines === r.lines)?.unit,
      );
    expect([...new Set(units(4))].sort()).toEqual([1, 2]);
    expect([...new Set(units(10))].sort()).toEqual([5, 6]);
    expect(new Set(units(20)).size).toBeGreaterThan(6);
    for (const stage of [4, 7, 10, 13, 16, 19, 21]) {
      for (const { question } of lookWbReadings(lookWbUnitForStage(stage))) {
        expect(question.choices).toHaveLength(3);
        expect(question.prompt).not.toBe('What do I like?');
      }
    }
  });
});
