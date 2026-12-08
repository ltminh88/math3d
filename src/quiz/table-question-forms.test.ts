// Table-question forms (R188): eligibility by box, avoidance of the just-seen
// form, fingerprints, orientation, and the solved-equation text.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import {
  eligibleTableForms,
  nearDividendDistractors,
  nearFactorDistractors,
  orientTableFact,
  pickTableForm,
  tableFormFingerprint,
  tableQuestionSolved,
  tableTriple,
} from './table-question-forms';

describe('eligibleTableForms', () => {
  it('box 1 shows the easy forms plus groups (R370 decision e)', () => {
    expect(eligibleTableForms('mul', 1, 4)).toEqual(['direct', 'div-link', 'groups']);
    expect(eligibleTableForms('div', 1, 0)).toEqual(['direct', 'div-link', 'groups']);
  });

  it('box 2+ adds the hard forms; count-on needs a small count', () => {
    expect(eligibleTableForms('mul', 2, 4)).toEqual([
      'direct',
      'div-link',
      'find-factor-a',
      'find-factor-b',
      'groups',
      'count-on',
      'which-fact',
    ]);
    // Count 6 would show five terms before "?" — no count-on form.
    expect(eligibleTableForms('mul', 2, 6)).not.toContain('count-on');
    // Div facts never count on.
    expect(eligibleTableForms('div', 5, 0)).toEqual([
      'div-link',
      'find-factor-a',
      'find-factor-b',
      'groups',
      'which-fact',
      'compare-sign',
    ]);
  });

  it('box 3 adds compare-sign; box 4 drops direct', () => {
    expect(eligibleTableForms('mul', 3, 4)).toEqual([
      'direct',
      'div-link',
      'find-factor-a',
      'find-factor-b',
      'groups',
      'count-on',
      'which-fact',
      'compare-sign',
    ]);
    expect(eligibleTableForms('mul', 4, 4)).toEqual([
      'div-link',
      'find-factor-a',
      'find-factor-b',
      'groups',
      'count-on',
      'which-fact',
      'compare-sign',
    ]);
    expect(eligibleTableForms('div', 3, 0)).toEqual([
      'direct',
      'div-link',
      'find-factor-a',
      'find-factor-b',
      'groups',
      'which-fact',
      'compare-sign',
    ]);
  });
});

describe('pickTableForm', () => {
  it('avoids the forms the fact has just seen', () => {
    const key = 'mul:3x4';
    const seen = [
      'direct',
      'div-link',
      'find-factor-a',
      'find-factor-b',
      'groups',
      'which-fact',
      'compare-sign',
    ].map((f) => tableFormFingerprint(key, f as 'direct'));
    // Only count-on is fresh: every seed picks it.
    for (let seed = 1; seed <= 10; seed++) {
      expect(pickTableForm('mul', 3, 4, key, seen, mulberry32(seed))).toBe('count-on');
    }
  });

  it('falls back to an eligible form when every form is seen', () => {
    const key = 'mul:3x4';
    const seen = [
      'direct',
      'div-link',
      'find-factor-a',
      'find-factor-b',
      'groups',
      'count-on',
      'which-fact',
      'compare-sign',
    ].map((f) => tableFormFingerprint(key, f as 'direct'));
    const form = pickTableForm('mul', 3, 4, key, seen, mulberry32(1));
    expect(eligibleTableForms('mul', 3, 4)).toContain(form);
  });

  it('is deterministic for a seeded rng', () => {
    const key = 'mul:3x4';
    expect(pickTableForm('mul', 3, 4, key, [], mulberry32(7))).toBe(
      pickTableForm('mul', 3, 4, key, [], mulberry32(7)),
    );
  });
});

describe('tableFormFingerprint', () => {
  it('differs per form and per fact, and is stable', () => {
    const a = tableFormFingerprint('mul:3x4', 'direct');
    expect(tableFormFingerprint('mul:3x4', 'direct')).toBe(a);
    expect(tableFormFingerprint('mul:3x4', 'groups')).not.toBe(a);
    expect(tableFormFingerprint('mul:3x5', 'direct')).not.toBe(a);
  });
});

describe('orientTableFact', () => {
  it('uses the filtered table when it matches', () => {
    expect(orientTableFact('mul:3x4', 3, mulberry32(1))).toEqual([3, 4]);
    expect(orientTableFact('mul:3x4', 4, mulberry32(1))).toEqual([4, 3]);
  });

  it('picks a valid orientation for table 0', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const [a, b] = orientTableFact('mul:3x4', 0, mulberry32(seed));
      expect([a, b].sort()).toEqual([3, 4]);
    }
  });

  it('refuses div keys', () => {
    expect(() => orientTableFact('div:12/3', 0, mulberry32(1))).toThrow();
  });
});

describe('tableTriple / tableQuestionSolved', () => {
  it('mul is (a, b, product)', () => {
    const q = { factKey: 'mul:3x4', a: 3, b: 4, answer: 12, c: 12 };
    expect(tableTriple(q)).toEqual({ x: 3, y: 4, z: 12 });
    expect(tableQuestionSolved(q)).toBe('3 × 4 = 12');
  });

  it('div is (quotient, divisor, dividend)', () => {
    const q = { factKey: 'div:12/3', a: 12, b: 3, answer: 4, c: 12 };
    expect(tableTriple(q)).toEqual({ x: 4, y: 3, z: 12 });
    expect(tableQuestionSolved(q)).toBe('12 : 3 = 4');
  });
});

describe('distractors', () => {
  it('near factors stay in 1..10, off the answer, and unique', () => {
    for (let answer = 1; answer <= 10; answer++) {
      for (let seed = 1; seed <= 5; seed++) {
        const d = nearFactorDistractors(answer, answer === 3 ? 4 : 3, mulberry32(seed));
        expect(d).toHaveLength(2);
        expect(new Set(d).size).toBe(2);
        for (const n of d) {
          expect(n).toBeGreaterThanOrEqual(1);
          expect(n).toBeLessThanOrEqual(10);
          expect(n).not.toBe(answer);
        }
      }
    }
  });

  it('near dividends stay positive and off the dividend', () => {
    for (const [c, b] of [
      [12, 3],
      [2, 2],
      [20, 4],
      [6, 1],
    ] as const) {
      const d = nearDividendDistractors(c, b, mulberry32(1));
      expect(d).toHaveLength(2);
      expect(new Set(d).size).toBe(2);
      for (const n of d) {
        expect(n).toBeGreaterThan(0);
        expect(n).not.toBe(c);
      }
    }
  });
});
