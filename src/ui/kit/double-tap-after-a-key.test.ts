import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { restDoubleTaps } from './next-step-rests';

type Click = { detail: number; clientX: number; clientY: number; timeStamp: number };
type Hold = (
  event: Click & { target: object; stopPropagation: () => void; eventPhase: number },
) => void;

/** An answer that stands where the last one stood, as those of the next question often do. */
function answer(label: string) {
  const marks = new Map<string, string>();
  return {
    textContent: label,
    getBoundingClientRect: () => ({ left: 100, right: 300, top: 500, bottom: 548 }) as DOMRect,
    hasAttribute: (name: string) => marks.has(name),
    setAttribute: (name: string, value: string) => marks.set(name, value),
    removeAttribute: (name: string) => marks.delete(name),
  };
}

/**
 * The screen a child plays on, with the guard on it: whether a click gets through. `then` is what
 * the game does with it, before the browser has finished with the click.
 */
function screen(shown: object[]) {
  const held = new Set<Hold>();
  restDoubleTaps({
    querySelectorAll: () => shown,
    addEventListener: (_type: string, hold: Hold) => held.add(hold),
  } as unknown as HTMLElement);
  return (button: object, timeStamp: number, detail: number, then?: () => void): boolean => {
    const stopPropagation = vi.fn();
    const target = { closest: () => button };
    const at = { detail, clientX: 200, clientY: 524, timeStamp };
    const event = { ...at, target, stopPropagation, eventPhase: 1 };
    for (const hold of held) hold(event);
    const taken = stopPropagation.mock.calls.length === 0;
    if (taken) then?.();
    event.eventPhase = 0;
    return taken;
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

it('a key between two taps ends the wait: the second tap is no longer the twin of the first', () => {
  const first = answer('12');
  const next = answer('15');
  const shown = [first];
  const takes = screen(shown);
  expect(takes(first, 1_000, 1)).toBe(true);
  shown.splice(0, 1, next);
  vi.advanceTimersByTime(40);
  expect(next.hasAttribute('aria-disabled')).toBe(true);
  expect(takes(next, 1_050, 0)).toBe(true);
  expect(next.hasAttribute('aria-disabled')).toBe(false);
  expect(takes(next, 1_100, 1)).toBe(true);
});

it('the click the game sends on to the card belongs to the tap on the board it is handling', () => {
  const stone = { ...answer('C'), matches: () => true };
  const option = answer('Hình C');
  const takes = screen([stone, option]);
  let chosen = 0;
  const choose = () => {
    if (takes(option, 1_010, 0)) chosen++;
  };
  expect(takes(stone, 1_000, 1, choose)).toBe(true);
  expect(takes(stone, 1_110, 1, choose)).toBe(false);
  expect(chosen).toBe(1);
});
