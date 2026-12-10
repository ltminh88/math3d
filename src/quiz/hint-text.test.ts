// The hint ladder locks as soon as it has nothing new to show: the last rung, or the next
// rung repeating the one on screen. The two new forms have only two distinct rungs, so their
// button locks after the second press instead of showing the second rung twice.
import { describe, expect, it } from 'vitest';
import { hintExhausted } from './hint-text';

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
