import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { casePairConfusable, casePairLetters } from '../../content/look-wb/look-wb-case-pair';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import { casePairItem } from './case-pair-item';

describe('case-pair generator', () => {
  it('makes one target and three unlike distractors from the stage block', () => {
    for (const stage of [4, 7, 10]) {
      const unit = lookWbUnitForStage(stage);
      const seen = new Set<string>();
      for (let seed = 0; seed < 200; seed++) {
        const item = casePairItem('en-lwb-case-pair', unit, mulberry32(seed));
        if (item.kind !== 'case-pair') throw new Error('wrong kind');
        seen.add(item.letter);
        expect(casePairLetters(stage)).toContain(item.letter);
        expect(item.choices).toHaveLength(4);
        expect(new Set(item.choices).size).toBe(4);
        expect(item.choices[item.answer]).toBe(item.letter);
        for (const choice of item.choices) {
          expect(casePairLetters(stage)).toContain(choice);
          if (choice !== item.letter) expect(casePairConfusable(item.letter, choice)).toBe(false);
        }
        expect(item.keyWord[0]).toBe(item.letter);
      }
      expect(seen.size, `stage ${stage} variety`).toBe(casePairLetters(stage).length);
    }
  });

  it('throws before review 1', () => {
    for (const stage of [1, 2, 3]) {
      expect(() =>
        casePairItem('en-lwb-case-pair', lookWbUnitForStage(stage), mulberry32(1)),
      ).toThrow(/case-pair/);
    }
  });
});
