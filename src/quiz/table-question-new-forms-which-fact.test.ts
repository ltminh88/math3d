// The which-fact table-question form (box ≥ 2). Red first: the builder did not exist yet.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { whichFactTexts } from '../ui/table-form-strings';
import { hintText } from './hint-text';
import type { Question } from './question-types';
import { buildWhichFact } from './table-question-new-forms';

const TABLES = [2, 3, 4, 5, 6, 7, 8, 9];

describe('buildWhichFact', () => {
  it('mul: exactly one choice equals the product, 3 different operations, all numbers ≤ 100', () => {
    for (const table of TABLES) {
      // 500 draws per table (10 others × 50 seeds): the unique-answer guarantee.
      const labelRe = new RegExp(`^${table} × (\\d+)$`);
      for (let other = 1; other <= 10; other++) {
        for (let seed = 1; seed <= 50; seed++) {
          const q = buildWhichFact('mul', table, other, mulberry32(seed));
          expect(q.options).toHaveLength(3);
          const values = q.options.map((o) => o.value);
          expect(new Set(values).size).toBe(3);
          expect(q.answer).toBe(table * other);
          expect(values.filter((v) => v === q.answer)).toHaveLength(1);
          for (const v of values) {
            expect(v).toBeGreaterThanOrEqual(1);
            expect(v).toBeLessThanOrEqual(100);
          }
          // Labels are three different operations of the table being learned.
          expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
          for (const o of q.options) expect(o.label).toMatch(labelRe);
        }
      }
    }
  });

  it('div: exactly one choice equals the quotient, 3 different divisions', () => {
    for (const table of TABLES) {
      // 500 draws per table (10 quotients × 50 seeds).
      const labelRe = new RegExp(`^(\\d+) : ${table}$`);
      for (let quotient = 1; quotient <= 10; quotient++) {
        for (let seed = 1; seed <= 50; seed++) {
          const q = buildWhichFact('div', table, quotient, mulberry32(seed));
          expect(q.options).toHaveLength(3);
          const values = q.options.map((o) => o.value);
          expect(new Set(values).size).toBe(3);
          expect(q.answer).toBe(quotient);
          expect(values.filter((v) => v === q.answer)).toHaveLength(1);
          for (const v of values) {
            expect(v).toBeGreaterThanOrEqual(1);
            expect(v).toBeLessThanOrEqual(10);
          }
          expect(new Set(q.options.map((o) => o.label)).size).toBe(3);
          for (const o of q.options) expect(o.label).toMatch(labelRe);
        }
      }
    }
  });

  it('is deterministic for a seeded rng', () => {
    expect(buildWhichFact('mul', 3, 8, mulberry32(7))).toEqual(
      buildWhichFact('mul', 3, 8, mulberry32(7)),
    );
  });
});

describe('which-fact prompt (Vietnamese, read back whole)', () => {
  const options = [
    { value: 24, label: '3 × 8' },
    { value: 18, label: '3 × 6' },
    { value: 21, label: '3 × 7' },
  ];
  it('which-fact asks for the expression that equals the target', () => {
    const mul: Question = {
      id: 'm3_8',
      factKey: 'mul:3x8',
      a: 3,
      b: 8,
      answer: 24,
      options,
      review: false,
      form: 'which-fact',
      c: 24,
    };
    expect(whichFactTexts(mul).ask).toBe('Phép tính nào có kết quả bằng 24?');
    const div: Question = { ...mul, id: 'd24_3', factKey: 'div:24/3', a: 24, b: 3, answer: 8 };
    expect(whichFactTexts(div).ask).toBe('Phép chia nào có kết quả bằng 8?');
  });
});

describe('which-fact hints never leak the answer (any rung)', () => {
  it('which-fact hints name the target but never the expression', () => {
    const q: Question = {
      id: 'm3_8',
      factKey: 'mul:3x8',
      a: 3,
      b: 8,
      answer: 24,
      options: [
        { value: 24, label: '3 × 8' },
        { value: 18, label: '3 × 6' },
        { value: 21, label: '3 × 7' },
      ],
      review: false,
      form: 'which-fact',
      c: 24,
    };
    for (const level of [1, 2, 3]) {
      const text = hintText(q, level);
      expect(text).not.toContain('3 × 8');
      expect(text).not.toContain('8 + 8 + 8');
      expect(text).toContain('24');
    }
  });
});
