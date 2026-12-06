// A LOOK reading round reads one of its own unit's texts: the generator draws among the unit's
// texts (never by array position), and over enough seeds every text of the unit shows up.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { LOOK_READING_TEXTS, lookReadingTextsForUnit } from '../../content/look/look-reading-texts';
import { lookUnitForStage } from '../../content/look/look-units';
import { generateItem } from '../item-generators';

/** The LOOK read-and-answer stage of each unit 1–12, in unit order. */
const LOOK_READ_STAGES = [13, 16, 20, 23, 27, 30, 34, 37, 41, 44, 48, 51] as const;
const SEEDS = 40;

const linesOf = (lines: readonly string[]): string => lines.join(' | ');

describe('read-and-answer: LOOK texts by unit', () => {
  it('lookReadingTextsForUnit returns only that unit’s texts, none outside 1–12', () => {
    for (let unit = 1; unit <= 12; unit++) {
      const texts = lookReadingTextsForUnit(unit);
      expect(texts.length, `unit ${unit}`).toBe(2);
      for (const text of texts) expect(text.unit).toBe(unit);
    }
    expect(lookReadingTextsForUnit(0)).toEqual([]);
    expect(lookReadingTextsForUnit(13)).toEqual([]);
  });

  it('draws only texts of the stage unit, and every text of that unit appears', () => {
    for (const [index, stage] of LOOK_READ_STAGES.entries()) {
      const unitNo = index + 1;
      const unit = lookUnitForStage(stage);
      expect(unit.title, `stage ${stage}`).toContain(`U${unitNo}`);
      const own = LOOK_READING_TEXTS.filter((t) => t.unit === unitNo).map((t) => linesOf(t.lines));
      expect(own.length, `unit ${unitNo} texts`).toBe(2);
      const drawn = new Set<string>();
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = generateItem(
          'en-look-read-answer',
          'read-and-answer',
          1,
          unit,
          mulberry32(seed),
        );
        if (item.kind !== 'read-and-answer') throw new Error(`stage ${stage}: ${item.kind}`);
        const text = linesOf(item.text);
        expect(own, `stage ${stage} seed ${seed}: ${text}`).toContain(text);
        drawn.add(text);
      }
      expect([...drawn].sort(), `unit ${unitNo}`).toEqual([...own].sort());
    }
  });
});
