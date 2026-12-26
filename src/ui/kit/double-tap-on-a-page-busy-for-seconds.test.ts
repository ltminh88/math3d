// Leaving a level frees the page for a moment and then keeps it busy for seconds. The clock that
// forgets a tap was overdue by then and rang before the page heard the second tap of the pair.
import { afterEach, expect, it, vi } from 'vitest';
import { restDoubleTaps } from './next-step-rests';

type Ear = (event: object) => void;

const button = (label: string) => ({
  textContent: label,
  getBoundingClientRect: () => ({ left: 100, right: 300, top: 500, bottom: 548 }) as DOMRect,
  hasAttribute: () => false,
  setAttribute: () => {},
  removeAttribute: () => {},
});

function screen(shown: object[]) {
  const ears = new Map<string, Ear>();
  restDoubleTaps({
    isConnected: true,
    querySelectorAll: () => shown,
    addEventListener: (type: string, ear: Ear) => ears.set(type, ear),
  } as unknown as HTMLElement);
  /** The finger comes down at `at`; the page gets round to its click at `heardAt`. */
  return (target: object, at: number, heardAt: number): boolean => {
    ears.get('pointerdown')?.({ timeStamp: at });
    const stopPropagation = vi.fn();
    const place = { detail: 1, clientX: 200, clientY: 524, timeStamp: heardAt, eventPhase: 1 };
    ears.get('click')?.({ ...place, target: { closest: () => target }, stopPropagation });
    return stopPropagation.mock.calls.length === 0;
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('the second tap of a pair counts for nothing, however long the page was busy in between', () => {
  let now = 0;
  let timers: { due: number; run: () => void }[] = [];
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.stubGlobal('setTimeout', (run: () => void, ms = 0) => timers.push({ due: now + ms, run }));
  vi.stubGlobal('clearTimeout', () => {});
  vi.stubGlobal('setInterval', () => 0);
  vi.stubGlobal('clearInterval', () => {});
  vi.stubGlobal(
    'MutationObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
  /** The page is free at `at`: whatever is due by then runs, late or not. */
  const freeAt = (at: number): void => {
    now = at;
    const due = timers.filter((timer) => timer.due <= now);
    timers = timers.filter((timer) => timer.due > now);
    for (const { run } of due) run();
  };
  const leave = button('Về thế giới');
  const daily = button('Luyện tập');
  const level = screen([leave]);
  const hud = screen([daily]);
  now = 10_000;
  expect(level(leave, 10_000, 10_000)).toBe(true);
  freeAt(10_005);
  freeAt(12_600);
  expect(hud(daily, 10_090, 12_610)).toBe(false);
  // Some seconds later nothing is left of the pair.
  freeAt(13_700);
  freeAt(14_800);
  expect(hud(daily, 14_900, 14_900)).toBe(true);
});
