import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { restDoubleTaps } from './next-step-rests';

type Tap = {
  detail: number;
  clientX: number;
  clientY: number;
  timeStamp: number;
  target: { closest: (selector: string) => object | null };
};
type Hold = (event: Tap & { stopPropagation: () => void }) => void;

/** A button at a fixed place, with the marks a wrong answer leaves on it. */
function button(label: string) {
  const place = { left: 100, right: 300, top: 500, bottom: 548 };
  const classes = new Set<string>();
  const marks = new Map<string, string>();
  const element = {
    textContent: label,
    matches: (selector: string) =>
      selector.split(', ').some((part) => classes.has(part.replace('.', '')) || marks.has(part)),
    getBoundingClientRect: () => ({ ...place }) as DOMRect,
    hasAttribute: (name: string) => marks.has(name),
    setAttribute: (name: string, value: string) => marks.set(name, value),
    removeAttribute: (name: string) => marks.delete(name),
  };
  return {
    element,
    markWrong: (name = 'wrong'): void => {
      classes.add(name);
    },
    /** One choice however often it is tapped, as a stone on the valley's board says. */
    countOnce: (): void => {
      marks.set('[data-double-tap="once"]', '');
    },
    rests: () => marks.get('aria-disabled') === 'true',
    tap: (timeStamp: number, detail = 1): Tap => ({
      detail,
      clientX: 200,
      clientY: 524,
      timeStamp,
      target: { closest: () => element },
    }),
  };
}

/** The screen a child plays on, with the guard on it: whether a tap gets through. */
function screen(shown: Array<{ element: object }> = []) {
  const held = new Set<Hold>();
  const root = {
    querySelectorAll: () => shown.map(({ element }) => element),
    addEventListener: (_type: string, hold: Hold) => held.add(hold),
    removeEventListener: (_type: string, hold: Hold) => held.delete(hold),
  };
  restDoubleTaps(root as unknown as HTMLElement);
  return (tap: Tap): boolean => {
    const stopPropagation = vi.fn();
    for (const hold of held) hold({ ...tap, stopPropagation });
    return stopPropagation.mock.calls.length === 0;
  };
}

class Watcher {
  observe(): void {}
  disconnect(): void {}
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('MutationObserver', Watcher);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('a double tap on a wrong answer', () => {
  it('counts once when the answer is marked wrong by the first tap', () => {
    const answer = button('cat');
    const takes = screen([answer]);
    expect(takes(answer.tap(1_000))).toBe(true);
    answer.markWrong();
    expect(takes(answer.tap(1_110))).toBe(false);
    // The tap that counted for nothing does not start the wait again.
    expect(takes(answer.tap(1_220))).toBe(true);
  });

  it('counts once when the answer was already marked wrong and is tapped again', () => {
    const answer = button('cat');
    answer.markWrong('incorrect');
    const takes = screen([answer]);
    expect(takes(answer.tap(1_000))).toBe(true);
    expect(takes(answer.tap(1_110))).toBe(false);
  });

  it('says the wrong answer rests while a tap on it counts for nothing', () => {
    const answer = button('cat');
    const takes = screen([answer]);
    takes(answer.tap(1_000));
    answer.markWrong();
    vi.advanceTimersByTime(40);
    expect(answer.rests()).toBe(true);
    vi.advanceTimersByTime(120);
    expect(answer.rests()).toBe(false);
  });

  it('counts again when the child taps the same wrong answer after half a second', () => {
    const answer = button('cat');
    const takes = screen([answer]);
    expect(takes(answer.tap(1_000))).toBe(true);
    answer.markWrong();
    expect(takes(answer.tap(1_600))).toBe(true);
  });

  it('counts once on a place on a board, which carries no mark of being wrong', () => {
    const stone = button('');
    stone.countOnce();
    const takes = screen([stone]);
    expect(takes(stone.tap(1_000))).toBe(true);
    expect(takes(stone.tap(1_110))).toBe(false);
    expect(takes(stone.tap(1_600))).toBe(true);
  });

  it('still types a number with the same digit twice', () => {
    const digit = button('1');
    const takes = screen([digit]);
    expect(takes(digit.tap(1_000))).toBe(true);
    expect(takes(digit.tap(1_110))).toBe(true);
  });

  it('lets a key on the wrong answer through at once', () => {
    const answer = button('cat');
    const takes = screen([answer]);
    expect(takes(answer.tap(1_000))).toBe(true);
    answer.markWrong();
    expect(takes(answer.tap(1_110, 0))).toBe(true);
  });
});
