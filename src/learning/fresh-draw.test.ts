import { describe, expect, it } from 'vitest';
import { drawFresh } from './fresh-draw';

/** A draw over a fixed queue of values; counts the calls it served. */
function queueDraw(values: readonly number[]): { draw: () => number; calls: () => number } {
  let i = 0;
  return {
    draw: () => {
      const v = values[i % values.length] as number;
      i += 1;
      return v;
    },
    calls: () => i,
  };
}

const identity = (v: number): number => v;

describe('drawFresh', () => {
  it('with empty seen returns the first draw and calls the draw once', () => {
    const q = queueDraw([5, 6, 7]);
    expect(drawFresh(q.draw, identity, [])).toBe(5);
    expect(q.calls()).toBe(1);
  });

  it('skips seen candidates and stops at the first unseen one', () => {
    const q = queueDraw([5, 6, 7]);
    expect(drawFresh(q.draw, identity, [5, 6])).toBe(7);
    expect(q.calls()).toBe(3);
  });

  it('returns the only item of a one-item pool, without throwing', () => {
    const q = queueDraw([4]);
    expect(drawFresh(q.draw, identity, [4])).toBe(4);
    expect(q.calls()).toBe(8);
  });

  it('when every try is seen, returns the least recently seen candidate', () => {
    const q = queueDraw([3, 2, 3, 2]);
    // seen is oldest first: 2 is older than 3.
    expect(drawFresh(q.draw, identity, [2, 3])).toBe(2);
    expect(drawFresh(queueDraw([3, 2]).draw, identity, [3, 2])).toBe(3);
  });

  it('a duplicate in seen counts at its newest position', () => {
    // 2 shows oldest and again newest: 3 is now the least recently seen.
    expect(drawFresh(queueDraw([2, 3]).draw, identity, [2, 3, 2])).toBe(3);
  });

  it('keeps the bound on tries, and at least one try', () => {
    const q = queueDraw([1, 1, 1, 9]);
    expect(drawFresh(q.draw, identity, [1], 3)).toBe(1);
    expect(q.calls()).toBe(3);
    const one = queueDraw([1, 9]);
    expect(drawFresh(one.draw, identity, [1], 0)).toBe(1);
    expect(one.calls()).toBe(1);
  });

  it('compares by the fingerprint, not the item', () => {
    const items = [{ id: 'a' }, { id: 'b' }];
    const q = queueDraw([0, 1]);
    const fp = (item: { id: string }): number => (item.id === 'a' ? 10 : 11);
    expect(drawFresh(() => items[q.draw()] as { id: string }, fp, [10])).toBe(items[1]);
  });
});
