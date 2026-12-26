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
  /** The other hand taps `target` at `at`, with the thumb's time on its pointerdown. */
  return (target: object, at: number): boolean => {
    vi.advanceTimersByTime(at - performance.now());
    send('pointerdown', { timeStamp: 20, isPrimary: false });
    const stopPropagation = vi.fn();
    const place = { detail: 1, clientX: 200, clientY: 524, timeStamp: at + 40 };
    send('click', { ...place, target: { closest: () => target }, stopPropagation, eventPhase: 1 });
    return stopPropagation.mock.calls.length === 0;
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

it('two choices of the other hand both count, and a double tap still counts once', () => {
  const check = button('Kiểm tra');
  const next = button('Câu tiếp theo');
  const shown = [check];
  const tapped = screen(shown);
  expect(tapped(check, 5_000)).toBe(true);
  shown.splice(0, 1, next);
  expect(tapped(next, 5_600), 'more than half a second later').toBe(true);
  shown.splice(0, 1, check);
  expect(tapped(check, 5_700), 'the same finger once more').toBe(false);
});
