// The term-test result screen: score out of ten, ten areas in slot order
// marked by word and shape (never colour alone, never red), at most three
// review buttons labelled with the lesson/stage the missed skill really
// opens, and praise at every score including zero. Both languages.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { GRADE3_TERM_TEST_SLOTS } from '../learning/term-test-grade3-slots';
import type { TermTestOutcome } from '../learning/term-test-plan';
import { planTermTest } from '../learning/term-test-plan';
import { nextTermTestSeed, termTestResultHtml } from './term-test-run';

afterEach(() => setLanguage('vi'));

const outcomes = (missed: number[]): TermTestOutcome[] =>
  GRADE3_TERM_TEST_SLOTS.map((slot, i) => ({
    skillId: slot.pool[0] as string,
    firstTry: !missed.includes(i),
  }));

const resolveReview = (skillId: string) =>
  GRADE3_TERM_TEST_SLOTS.findIndex((slot) => slot.pool.includes(skillId)) + 11;

const html = (missed: number[], kind: 'lesson' | 'stage' = 'lesson') =>
  termTestResultHtml({
    slots: GRADE3_TERM_TEST_SLOTS,
    outcomes: outcomes(missed),
    kind,
    resolveReview,
  });

const count = (text: string, needle: string) => text.split(needle).length - 1;

describe('term-test result screen', () => {
  it('a perfect test: 10/10, ten right areas, no review button', () => {
    const result = html([]);
    expect(result).toContain('10/10');
    expect(count(result, 'term-test-area is-right')).toBe(10);
    expect(count(result, 'data-review-n')).toBe(0);
    expect(result).toContain('Giỏi quá');
  });

  it('three missed areas: score, marks and three review buttons in slot order', () => {
    const result = html([1, 4, 9]);
    expect(result).toContain('7/10');
    expect(count(result, 'term-test-area is-right')).toBe(7);
    expect(count(result, 'term-test-area is-review')).toBe(3);
    expect(count(result, 'data-review-n')).toBe(3);
    // Labels carry the number resolveReview returns for the missed skill.
    expect(result).toContain('Ôn lại: Cộng, trừ trong 1 000 (Bài 12)');
    expect(result).toContain('Ôn lại: Hình học (Bài 15)');
    expect(result).toContain('Ôn lại: Bài toán hai bước (Bài 20)');
    expect(result.indexOf('Bài 12')).toBeLessThan(result.indexOf('Bài 15'));
  });

  it('ten missed areas: 0/10, praise still, only the first three review buttons', () => {
    const result = html([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(result).toContain('0/10');
    expect(count(result, 'term-test-area is-review')).toBe(10);
    expect(count(result, 'data-review-n')).toBe(3);
    expect(result).toContain('làm hết đề');
    expect(result).not.toContain('is-wrong');
  });

  it('each area is readable by word alone, for a screen reader too', () => {
    const result = html([0]);
    expect(result).toContain('aria-label="Số đến 1 000: Ôn lại"');
    expect(result).toContain('aria-label="Bảng nhân, bảng chia: Đúng"');
    expect(result).toContain('>Ôn lại</span>');
    expect(result).toContain('>Đúng</span>');
  });

  it('stage kind labels review buttons with the stage number', () => {
    expect(html([2], 'stage')).toContain('Ôn lại: Bảng nhân, bảng chia (Chặng 13)');
  });

  it('speaks English too', () => {
    setLanguage('en');
    const result = html([2]);
    expect(result).toContain('9/10');
    expect(result).toContain('Review: Multiplication and division tables (Lesson 13)');
    expect(result).toContain('aria-label="Multiplication and division tables: Review"');
    expect(result).toContain('Another test');
    expect(result).toContain('>Close</button>');
  });

  it('praise never scolds, at any score', () => {
    for (const missed of [
      [],
      [0, 1],
      [0, 1, 2, 3, 4],
      [0, 1, 2, 3, 4, 5, 6, 7, 8],
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    ]) {
      const result = html(missed);
      expect(result).toMatch(/term-test-praise">[^<]+</);
      expect(result).not.toContain('chưa giỏi');
      expect(result).not.toContain('kém');
    }
  });
});

describe('the next test seed', () => {
  it('two presses give three different seeds, from the first press on', () => {
    const scope = `seed-probe-${Math.random()}`;
    const first = 20261229;
    const second = nextTermTestSeed(first, scope);
    const third = nextTermTestSeed(second, scope);
    expect(new Set([first, second, third]).size).toBe(3);
  });

  it('over 200 seeds the next test repeats all ten skills at most twice', () => {
    let identical = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const before = planTermTest(GRADE3_TERM_TEST_SLOTS, mulberry32(seed)).keys;
      const after = planTermTest(
        GRADE3_TERM_TEST_SLOTS,
        mulberry32(nextTermTestSeed(seed, `seed-probe-200-${seed}`)),
      ).keys;
      if (before.join() === after.join()) identical += 1;
    }
    expect(identical).toBeLessThanOrEqual(2);
  });
});
