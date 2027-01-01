// A text takes the largest letters with which all of it is in sight, between the two sizes its
// sheet allows; a text too long even for the smallest keeps those and scrolls.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useLargestLetters } from './largest-letters';

/** A box 600 px high; every pixel of the letters makes its text 25 px longer. */
function box(most: number, least: number, growth = 25, height = 600) {
  const given: number[] = [];
  vi.stubGlobal('getComputedStyle', () => ({
    getPropertyValue: (name: string) => ` ${name === '--most' ? most : least}px`,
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
  return { element: element as unknown as HTMLElement, given };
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
    const { element } = box(28, 22, 60);
    useLargestLetters(element);
    element.scrollTop = element.scrollHeight / 2;
    useLargestLetters(element);
    expect(element.scrollTop).toBe(element.scrollHeight / 2);
  });
});
