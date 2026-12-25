// A double tap that crosses screens counts once: the button that opens a
// dialog or the map, and the button that has just appeared under the finger
// in the new screen, share one memory of the last tap.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { restDoubleTaps } from './next-step-rests';

type Click = { detail: number; clientX: number; clientY: number; timeStamp: number };
type Hold = (
  event: Click & { target: object; stopPropagation: () => void; eventPhase: number },
) => void;

function button(label: string) {
  const marks = new Map<string, string>();
  return {
    textContent: label,
    getBoundingClientRect: () => ({ left: 100, right: 300, top: 500, bottom: 548 }) as DOMRect,
    hasAttribute: (name: string) => marks.has(name),
    setAttribute: (name: string, value: string) => marks.set(name, value),
    removeAttribute: (name: string) => marks.delete(name),
  };
}

/** One screen with the guard on it: whether a click on it gets through. */
function screen(shown: object[]) {
  const held = new Set<Hold>();
  restDoubleTaps({
    querySelectorAll: () => shown,
    addEventListener: (_type: string, hold: Hold) => held.add(hold),
  } as unknown as HTMLElement);
  return (pressed: object, timeStamp: number, detail = 1): boolean => {
    const stopPropagation = vi.fn();
    const event = {
      detail,
      clientX: 200,
      clientY: 524,
      timeStamp,
      target: { closest: () => pressed },
      stopPropagation,
      eventPhase: 1,
    };
    for (const hold of held) hold(event);
    event.eventPhase = 0;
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

it('the second tap does not press the button that appeared in the next screen', () => {
  const opener = button('Bản đồ');
  const region = button('Thành Phố Con Số');
  const hud = screen([opener]);
  const map = screen([region]);
  expect(hud(opener, 1_000)).toBe(true);
  expect(map(region, 1_090)).toBe(false);
  // A deliberate tap after the wait still counts.
  expect(map(region, 1_300)).toBe(true);
});

it('leaving a level, the second tap does not press the HUD button under it', () => {
  const leave = button('Về thế giới');
  const daily = button('Luyện tập');
  const level = screen([leave]);
  const hud = screen([daily]);
  expect(level(leave, 2_000)).toBe(true);
  expect(hud(daily, 2_090)).toBe(false);
});

it('a key still counts at once and ends the wait across screens', () => {
  const opener = button('Bài học');
  const next = button('Học tiếp');
  const hud = screen([opener]);
  const dialog = screen([next]);
  expect(hud(opener, 3_000)).toBe(true);
  expect(dialog(next, 3_050, 0)).toBe(true);
  expect(dialog(next, 3_100)).toBe(true);
});
