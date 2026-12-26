// Beside a thumb that lies still on the glass Safari can stamp the other finger's events with the
// time of the thumb. Two choices of that hand then looked like one eager finger, and the second,
// on the button that had come up in the same place, was swallowed.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { restDoubleTaps } from './next-step-rests';

type Ear = (event: object) => void;

/** A button in the place where the last one stood. */
const button = (label: string) => ({
  textContent: label,
  getBoundingClientRect: () => ({ left: 100, right: 300, top: 500, bottom: 548 }) as DOMRect,
  hasAttribute: () => false,
  setAttribute: () => {},
  removeAttribute: () => {},
});

function screen(shown: object[]) {
  const ears = new Map<string, Ear[]>();
  restDoubleTaps({
    querySelectorAll: () => shown,
    addEventListener: (type: string, ear: Ear) => ears.set(type, [...(ears.get(type) ?? []), ear]),
  } as unknown as HTMLElement);
  const send = (type: string, event: object) => {
    for (const ear of ears.get(type) ?? []) ear(event);
  };
  /** The page hears of a tap of the other hand on `target` at `at`, with the thumb's time on it. */
  return (target: object, at: number): boolean => {
    vi.advanceTimersByTime(at - performance.now());
    send('pointerdown', { timeStamp: 20, isPrimary: false });
    const stopPropagation = vi.fn();
    const place = { detail: 1, clientX: 200, clientY: 524, timeStamp: at + 40 };
    send('click', { ...place, target: { closest: () => target }, stopPropagation, eventPhase: 1 });
    return stopPropagation.mock.calls.length === 0;
  };
}

/** What waits for the next picture; `draw` puts it on the glass. */
const waiting: (() => void)[] = [];
const draw = (at: number): void => {
  vi.advanceTimersByTime(at - performance.now());
  for (const then of waiting.splice(0)) then();
  vi.advanceTimersByTime(1);
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('requestAnimationFrame', (then: () => void) => waiting.push(then));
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

it('two choices of the other hand both count, and a double tap still counts once', () => {
  const check = button('Kiểm tra');
  const next = button('Câu tiếp theo');
  const shown = [check];
  const tapped = screen(shown);
  expect(tapped(check, 5_000)).toBe(true);
  shown.splice(0, 1, next);
  draw(5_050);
  expect(tapped(next, 5_600), 'more than half a second later').toBe(true);
  shown.splice(0, 1, check);
  draw(5_650);
  expect(tapped(check, 5_700), 'the same finger once more').toBe(false);
});

it('a page that is busy with the first tap hears of the second late: it still counts once', () => {
  const next = button('Câu tiếp theo');
  const hint = button('Gợi ý');
  const shown = [next];
  const tapped = screen(shown);
  expect(tapped(next, 5_000)).toBe(true);
  shown.splice(0, 1, hint);
  expect(tapped(hint, 5_400), 'the new question is not on the glass yet').toBe(false);
  draw(5_420);
  expect(tapped(hint, 5_500), 'nobody reads a question that fast').toBe(false);
  expect(tapped(hint, 5_700), 'a choice of its own').toBe(true);
});
