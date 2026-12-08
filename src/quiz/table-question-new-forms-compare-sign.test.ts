// The compare-sign table-question form (box ≥ 3). Red first: the builder did not exist yet.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { compareSignTexts } from '../ui/table-form-strings';
import { hintText } from './hint-text';
import type { Question } from './question-types';
import { compareSignCode } from './table-question-forms';
import { buildCompareSign } from './table-question-new-forms';

describe('buildCompareSign', () => {
  it('the answer code matches the sign the comparison number implies', () => {
    for (const result of [24, 6, 8, 1]) {
      for (let seed = 1; seed <= 300; seed++) {
        const q = buildCompareSign(result, mulberry32(seed));
        expect(q.compareTo).toBeDefined();
        expect(q.compareTo as number).toBeGreaterThanOrEqual(1);
        expect(q.compareTo as number).toBeLessThanOrEqual(100);
        expect(q.options).toHaveLength(3);
        expect(new Set(q.options.map((o) => o.value)).size).toBe(3);
        const sign =
          result < (q.compareTo as number) ? '<' : result > (q.compareTo as number) ? '>' : '=';
        expect(q.answer).toBe(compareSignCode(sign));
        expect(q.options.map((o) => o.label).sort()).toEqual(['<', '=', '>']);
        expect(q.options.map((o) => o.value).sort((x, y) => x - y)).toEqual([1, 2, 3]);
      }
    }
  });

  it('a result of 100 never shows a number above 100 (no < sign)', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = buildCompareSign(100, mulberry32(seed));
      expect(q.compareTo as number).toBeLessThanOrEqual(100);
      expect(q.answer).not.toBe(compareSignCode('<'));
    }
  });

  it('a result of 99 keeps the comparison number at most 100', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = buildCompareSign(99, mulberry32(seed));
      expect(q.compareTo as number).toBeLessThanOrEqual(100);
    }
  });

  it('all three signs appear evenly over 300 draws', () => {
    const counts = { '<': 0, '=': 0, '>': 0 };
    for (let seed = 1; seed <= 300; seed++) {
      const q = buildCompareSign(24, mulberry32(seed));
      const sign = 24 < (q.compareTo as number) ? '<' : 24 > (q.compareTo as number) ? '>' : '=';
      counts[sign] += 1;
    }
    for (const sign of ['<', '=', '>'] as const) {
      expect(counts[sign]).toBeGreaterThanOrEqual(60);
      expect(counts[sign]).toBeLessThanOrEqual(140);
    }
  });

  it('is deterministic for a seeded rng', () => {
    expect(buildCompareSign(24, mulberry32(7))).toEqual(buildCompareSign(24, mulberry32(7)));
  });
});

describe('compare-sign prompt (Vietnamese, read back whole)', () => {
  it('compare-sign asks for the sign between the fact and its comparison number', () => {
    const mul: Question = {
      id: 'm6_4',
      factKey: 'mul:6x4',
      a: 6,
      b: 4,
      answer: 1,
      options: [
        { value: 1, label: '<' },
        { value: 2, label: '=' },
        { value: 3, label: '>' },
      ],
      review: false,
      form: 'compare-sign',
      c: 24,
      compareTo: 25,
    };
    expect(compareSignTexts(mul).ask).toBe('Điền dấu thích hợp: 6 × 4 ☐ 25');
    const div: Question = {
      ...mul,
      id: 'd24_3',
      factKey: 'div:24/3',
      a: 24,
      b: 3,
      answer: 8,
      compareTo: 9,
    };
    expect(compareSignTexts(div).ask).toBe('Điền dấu thích hợp: 24 : 3 ☐ 9');
  });
});

describe('compare-sign hints never leak the answer (any rung)', () => {
  it('compare-sign hints never name the product or the sign', () => {
    const q: Question = {
      id: 'm6_4',
      factKey: 'mul:6x4',
      a: 6,
      b: 4,
      answer: 1,
      options: [
        { value: 1, label: '<' },
        { value: 2, label: '=' },
        { value: 3, label: '>' },
      ],
      review: false,
      form: 'compare-sign',
      c: 24,
      compareTo: 25,
    };
    for (const level of [1, 2, 3]) {
      const text = hintText(q, level);
      expect(text).not.toContain('= 24');
      expect(text).not.toContain('24.');
      expect(text).toContain('25');
    }
  });
});
