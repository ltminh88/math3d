// The hint ladder locks as soon as it has nothing new to show: the last rung, or the next
// rung repeating the one on screen. The two new forms have only two distinct rungs, so their
// button locks after the second press instead of showing the second rung twice.
import { describe, expect, it } from 'vitest';
import { hintExhausted, hintText } from './hint-text';

describe('hint ladder exhaustion', () => {
  it('locks a plain question after the third rung', () => {
    const q = { a: 3, b: 4, answer: 12 };
    expect(hintExhausted(q, 0, 3)).toBe(false);
    expect(hintExhausted(q, 1, 3)).toBe(false);
    expect(hintExhausted(q, 2, 3)).toBe(false);
    expect(hintExhausted(q, 3, 3)).toBe(true);
  });

  it('locks a which-fact question after the second rung', () => {
    const q = { a: 3, b: 8, answer: 24, form: 'which-fact' as const, c: 24 };
    expect(hintExhausted(q, 0, 3)).toBe(false);
    expect(hintExhausted(q, 1, 3)).toBe(false);
    expect(hintExhausted(q, 2, 3)).toBe(true);
  });

  it('locks a compare-sign question after the second rung', () => {
    const q = { a: 3, b: 8, answer: 24, form: 'compare-sign' as const, c: 24, compareTo: 20 };
    expect(hintExhausted(q, 0, 3)).toBe(false);
    expect(hintExhausted(q, 1, 3)).toBe(false);
    expect(hintExhausted(q, 2, 3)).toBe(true);
  });
});

describe('multiplication hint order', () => {
  // a × b reads "a taken b times": b groups of a, added as a repeated b times,
  // matching how the textbook introduces multiplication.
  it('counts b groups of a and adds a b times', () => {
    const q = { a: 3, b: 6, answer: 18 };
    expect(hintText(q, 1)).toBe('Có 6 nhóm, mỗi nhóm 3 viên đá. Hãy đếm từng nhóm nhé!');
    expect(hintText(q, 2)).toBe('Cộng các nhóm lại: 3 + 3 + 3 + 3 + 3 + 3 = ?');
    expect(hintText(q, 3)).toBe('6 nhóm, mỗi nhóm 3 viên đá: 3 × 6 = 18. Mình cùng thử lại nhé!');
  });

  it('uses the times-one rule at rung 2 when b is 1', () => {
    expect(hintText({ a: 7, b: 1, answer: 7 }, 2)).toBe(
      '7 × 1 nghĩa là 7 được lấy 1 lần. Lấy đúng 1 lần thì được bao nhiêu nhỉ?',
    );
  });
});
