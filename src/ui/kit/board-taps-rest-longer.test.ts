// On a board with cards to put in order "Done" comes up where the last card lay, and "next" where
// "Done" stood. A finger that taps twice without hurry, a quarter of a second apart, used to press
// what had only just come up: the board was judged before the child had looked at it, or the praise
// was gone before it was read.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { restDoubleTaps } from './next-step-rests';

/** A button standing at `top`, on a board or beside one. */
function button(said: string, top: number, onBoard: boolean) {
  const place = { left: 100, right: 300, top, bottom: top + 48 };
  const marks = new Map<string, string>();
  const element = {
    textContent: said,
    closest: (selector: string) =>
      onBoard && selector === '[data-double-tap]' ? { dataset: { doubleTap: 'board' } } : null,
    getBoundingClientRect: () => place as DOMRect,
    hasAttribute: (name: string) => marks.has(name),
    setAttribute: (name: string, value: string) => marks.set(name, value),
    removeAttribute: (name: string) => marks.delete(name),
  };
  return { element, rests: () => marks.get('aria-disabled') === 'true' };
}
type Button = ReturnType<typeof button>;

/** A screen with the guard on it that shows these buttons. */
function screen(...shown: Button[]) {
  const held: Array<(event: object) => void> = [];
  const root = {
    querySelectorAll: () => shown.map(({ element }) => element),
    addEventListener: (_type: string, hold: (event: object) => void) => held.push(hold),
    removeEventListener: () => {},
  };
  restDoubleTaps(root as unknown as HTMLElement);
  return {
    show: (...now: Button[]) => shown.splice(0, shown.length, ...now),
    /** Whether a tap in the middle of `on` counts, so many ms after the page was opened. */
    counts: ({ element }: Button, timeStamp: number): boolean => {
      const stopPropagation = vi.fn();
      const { left, right, top, bottom } = element.getBoundingClientRect();
      const [clientX, clientY] = [(left + right) / 2, (top + bottom) / 2];
      const target = { closest: () => element };
      for (const hold of held)
        hold({ detail: 1, clientX, clientY, timeStamp, target, stopPropagation });
      return stopPropagation.mock.calls.length === 0;
    },
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'MutationObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const LAST_CARD = button('hồng', 500, true);
const DONE = button('Xong', 500, true);

describe('on a board with cards to put in order', () => {
  it('"Done" is not pressed by the second tap on the last card, however slow the finger is', () => {
    const page = screen(LAST_CARD);
    expect(page.counts(LAST_CARD, 1_000)).toBe(true);
    page.show(DONE);
    expect(page.counts(DONE, 1_160)).toBe(false);
    expect(page.counts(DONE, 1_270)).toBe(false);
    expect(page.counts(DONE, 1_390)).toBe(false);
    expect(page.counts(DONE, 1_420)).toBe(true);
  });

  it('"next" is not pressed by the second tap on "Done", although it stands beside the board', () => {
    const next = button('Câu tiếp theo', 500, false);
    const page = screen(DONE);
    expect(page.counts(DONE, 1_000)).toBe(true);
    page.show(next);
    expect(page.counts(next, 1_370)).toBe(false);
    expect(page.counts(next, 1_420)).toBe(true);
  });

  it('what comes up under the finger says for as long that it rests', () => {
    const done = button('Xong', 500, true);
    const page = screen(LAST_CARD);
    page.counts(LAST_CARD, 1_000);
    page.show(done);
    vi.advanceTimersByTime(380);
    expect(done.rests()).toBe(true);
    vi.advanceTimersByTime(40);
    expect(done.rests()).toBe(false);
  });

  it('the next card counts at once: it stood there to be chosen', () => {
    const other = button('đỏ', 440, true);
    const page = screen(LAST_CARD, other);
    expect(page.counts(LAST_CARD, 1_000)).toBe(true);
    expect(page.counts(other, 1_100)).toBe(true);
  });
});

describe('beside the boards', () => {
  it('a mark of another kind changes nothing: a key that is drawn anew is no board', () => {
    const [key, next] = [button('7', 500, false), button('Câu tiếp theo', 500, false)];
    key.element.closest = () => ({ dataset: { doubleTap: 'again' } });
    const page = screen(key);
    expect(page.counts(key, 1_000)).toBe(true);
    page.show(next);
    expect(page.counts(next, 1_160)).toBe(true);
  });

  it('what comes up in the place of an answer rests no longer than it did', () => {
    const [answer, next] = [button('12', 500, false), button('Câu tiếp theo', 500, false)];
    const page = screen(answer);
    expect(page.counts(answer, 1_000)).toBe(true);
    page.show(next);
    expect(page.counts(next, 1_140)).toBe(false);
    expect(page.counts(next, 1_160)).toBe(true);
  });
});
