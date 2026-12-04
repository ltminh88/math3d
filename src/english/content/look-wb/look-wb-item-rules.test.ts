import { describe, expect, it } from 'vitest';
import { LOOK_READING_TEXTS } from '../look/look-reading-texts';
import { lookWbFirstLetterPool, lookWbReadings } from './look-wb-item-rules';
import { lookWbKnownWords } from './look-wb-known-words';
import { lookAlike } from './look-wb-look-alike-families';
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
