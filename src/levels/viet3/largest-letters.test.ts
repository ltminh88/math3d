// A text takes the largest letters with which all of it is in sight, between the two sizes its
// sheet allows; a text too long even for the smallest keeps those and scrolls.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useLargestLetters } from './largest-letters';

/** A box 600 px high; every pixel of the letters makes its text 25 px longer. */
function box(most: number, least: number, growth = 25, height = 600) {
  const given: number[] = [];
  const sheet = { '--most': most, '--least': least };
  vi.stubGlobal('getComputedStyle', () => ({
    getPropertyValue: (name: keyof typeof sheet) => ` ${sheet[name]}px`,
  }));
  const element = {
    clientHeight: height,
    scrollTop: 0,
    get scrollHeight() {
      return Math.max(height, (given.at(-1) ?? 0) * growth);
    },
    style: {
      setProperty: (name: string, value: string) => {
        expect(name).toBe('--letters');
        given.push(Number.parseInt(value, 10));
      },
    },
  };
  return { element: element as unknown as HTMLElement, given, sheet };
}

afterEach(() => vi.unstubAllGlobals());

describe('the letters of a text', () => {
  it('are the largest ones where there is room', () => {
    const { element, given } = box(28, 22, 10);
    useLargestLetters(element);
    expect(given).toEqual([28]);
  });

  it('get smaller, one pixel at a time, until all of it is in sight', () => {
    const { element, given } = box(28, 20);
    useLargestLetters(element);
    expect(given.at(-1)).toBe(24);
  });

  it('never get smaller than the sheet allows', () => {
    const { element, given } = box(28, 22, 60);
    useLargestLetters(element);
    expect(given.at(-1)).toBe(22);
  });

  it('change without losing the place in a text that scrolls', () => {
    const { element, sheet } = box(28, 22, 60);
    useLargestLetters(element);
    const before = element.scrollHeight;
    element.scrollTop = before / 2;
    // The device is turned, and its other window has smaller letters for a long text.
    sheet['--least'] = 18;
    useLargestLetters(element);
    expect(element.scrollHeight).toBeLessThan(before);
    expect(element.scrollTop).toBe(element.scrollHeight / 2);
  });
});
