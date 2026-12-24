import { describe, expect, it } from 'vitest';
import { ENGLISH_BOOKS } from '../english-books';
import { kindsForSkill } from '../engine/kinds-for-skill';
import { extraKindsForUnit } from './extra-kinds-by-stage';

const cec = ENGLISH_BOOKS.cec;
const look = ENGLISH_BOOKS.look;

describe('extraKindsForUnit', () => {
  it('stage 9 (nhận biết) reaches at least five kinds across its skills', () => {
    const unit = cec.unitForStage(9);
    const extra = extraKindsForUnit('cec', unit);
    const kinds = new Set<string>();
    for (const skillId of unit.skillIds) {
      for (const kind of kindsForSkill(skillId)) kinds.add(kind);
      for (const kind of extra[skillId] ?? []) kinds.add(kind);
    }
    expect(kinds.size).toBeGreaterThanOrEqual(5);
    expect(extra['en-letters-a-d']).toContain('case-pair');
    expect(extra['en-words-a-d']).toContain('true-false');
  });

  it('spell-letters starts at CEC stage 10, not at the recog stage 9', () => {
    expect(extraKindsForUnit('cec', cec.unitForStage(9))['en-words-a-d']).not.toContain(
      'spell-letters',
    );
    expect(extraKindsForUnit('cec', cec.unitForStage(10))['en-words-a-d']).toContain(
      'spell-letters',
    );
  });

  it('case-pair rides the letters skill at letter and recog stages', () => {
    expect(extraKindsForUnit('cec', cec.unitForStage(10))['en-letters-a-d']).toContain(
      'case-pair',
    );
    expect(extraKindsForUnit('cec', cec.unitForStage(14))['en-letters-e-h']).toContain(
      'case-pair',
    );
  });

  it('LOOK Từ mới stages get spell-letters and true-false on the words skill', () => {
    const extra = extraKindsForUnit('look', look.unitForStage(11));
    expect(extra['en-look-u1-words']).toContain('spell-letters');
    expect(extra['en-look-u1-words']).toContain('true-false');
  });

  it('workbook, extra book and non-Từ-mới LOOK stages get nothing', () => {
    expect(extraKindsForUnit('look-wb', look.unitForStage(11))).toEqual({});
    expect(extraKindsForUnit('look-ex', look.unitForStage(11))).toEqual({});
    expect(extraKindsForUnit('look', look.unitForStage(12))).toEqual({});
    expect(extraKindsForUnit('cec', cec.unitForStage(1))).toEqual({});
  });

  it('a stage whose spell pool is under three words gets no spell-letters', () => {
    // CEC stage 40 (U) has one 3–5-letter word; LOOK U12 has one too.
    const u = extraKindsForUnit('cec', cec.unitForStage(40));
    expect(u['en-words-u-x'] ?? []).not.toContain('spell-letters');
    const u12 = extraKindsForUnit('look', look.unitForStage(49));
    expect(u12['en-look-u12-words'] ?? []).not.toContain('spell-letters');
  });
});
