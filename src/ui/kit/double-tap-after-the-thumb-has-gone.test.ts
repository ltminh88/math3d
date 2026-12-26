// Beside a resting thumb the guard against double taps goes by the clock of the page, because Safari
// stamps the other finger with the time of the thumb. Once the thumb has gone a finger's own time
// holds again: a page that hears of it late must not take a double tap for two choices.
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

it('a double tap counts once after the thumb has gone, also on a page that hears of it late', () => {
  const next = button('Câu tiếp theo');
  const hint = button('Gợi ý');
  const shown = [next];
  const ears = new Map<string, Ear[]>();
  restDoubleTaps({
    querySelectorAll: () => shown,
    addEventListener: (type: string, ear: Ear) => ears.set(type, [...(ears.get(type) ?? []), ear]),
  } as unknown as HTMLElement);
  const send = (type: string, event: object) => {
    for (const ear of ears.get(type) ?? []) ear(event);
  };
  /** The page hears at `at` of a tap whose finger came down at `cameDown`, beside the thumb or not. */
  const tapped = (target: object, at: number, cameDown: number, besideTheThumb: boolean) => {
    vi.advanceTimersByTime(at - performance.now());
    send('pointerdown', { timeStamp: cameDown, isPrimary: !besideTheThumb });
    const stopPropagation = vi.fn();
    const place = { detail: 1, clientX: 200, clientY: 524, timeStamp: at };
    send('click', { ...place, target: { closest: () => target }, stopPropagation, eventPhase: 1 });
    return stopPropagation.mock.calls.length === 0;
  };
  expect(tapped(next, 5_000, 20, true)).toBe(true);
  draw(5_050);
  expect(tapped(next, 7_000, 6_990, false), 'the thumb has gone').toBe(true);
  shown.splice(0, 1, hint);
  draw(7_050);
  expect(tapped(hint, 7_900, 7_090, false), 'the same finger once more, heard late').toBe(false);
});
