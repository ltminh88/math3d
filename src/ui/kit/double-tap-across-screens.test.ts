// A double tap that crosses screens counts once: the button that opens a
// dialog or the map, and whatever has just appeared under the finger in the
// new screen, share one memory of the last tap.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { restDoubleTaps } from './next-step-rests';

type Listener = (event: object) => void;
const PLACE = { left: 100, right: 300, top: 500, bottom: 548 };

function button(label: string, place = PLACE) {
  const marks = new Map<string, string>();
  return {
    textContent: label,
    getBoundingClientRect: () => place as DOMRect,
    hasAttribute: (name: string) => marks.has(name),
    setAttribute: (name: string, value: string) => marks.set(name, value),
    removeAttribute: (name: string) => marks.delete(name),
    rests: () => marks.get('aria-disabled') === 'true',
  };
}

/** A key of a pad that is drawn anew after every digit: each time another button, the same key. */
const padKey = (digit: string) => ({
  ...button(digit),
  matches: (selector: string) => selector.includes('again'),
});

type Tap = { x?: number; detail?: number; handledAt?: number; finger?: boolean };

/**
 * One screen with the guard on it. `tap` says whether a tap at `at` gets through to what it lands
 * on: a button, or a picture that takes taps (`null`).
 */
function screen(shown: object[]) {
  const listeners = new Map<string, Listener>();
  const root = {
    isConnected: true,
    querySelectorAll: vi.fn(() => shown),
    addEventListener: (type: string, listener: Listener) => listeners.set(type, listener),
  };
  restDoubleTaps(root as unknown as HTMLElement);
  /** What the browser does by itself (follow a link, fold a list) goes on after the last tap. */
  const browser = { goesOn: true };
  const tap = (
    pressed: object | null,
    at: number,
    { x = 200, detail = 1, handledAt = at, finger = detail > 0 }: Tap = {},
  ): boolean => {
    const stopPropagation = vi.fn();
    const preventDefault = vi.fn();
    const target = { closest: () => pressed };
    const place = { clientX: x, clientY: 524, target, preventDefault, stopPropagation };
    if (finger) listeners.get('pointerdown')?.({ ...place, timeStamp: at });
    const click = { ...place, detail, timeStamp: handledAt, eventPhase: 1 };
    listeners.get('click')?.(click);
    click.eventPhase = 0;
    browser.goesOn = preventDefault.mock.calls.length === 0;
    return stopPropagation.mock.calls.length === 0;
  };
  /** A touch the browser takes for a scroll: it comes down and no click follows. */
  const scroll = (at: number): void => {
    listeners.get('pointerdown')?.({ timeStamp: at });
    listeners.get('pointercancel')?.({ timeStamp: at + 20 });
  };
  return { root, tap, scroll, browser };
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

describe('the second tap of a pair', () => {
  it('does not press the button that appeared in the next screen', () => {
    const opener = button('Bản đồ');
    const region = button('Thành Phố Con Số');
    const hud = screen([opener]);
    const map = screen([region]);
    expect(hud.tap(opener, 1_000)).toBe(true);
    expect(map.tap(region, 1_090)).toBe(false);
    // A deliberate tap after the wait still counts.
    expect(map.tap(region, 1_300)).toBe(true);
  });

  it('does not press the HUD button under the cross that leaves a level', () => {
    const leave = button('Về thế giới');
    const daily = button('Luyện tập');
    const level = screen([leave]);
    const hud = screen([daily]);
    expect(level.tap(leave, 2_000)).toBe(true);
    expect(hud.tap(daily, 2_090)).toBe(false);
  });

  it('does not reach the map drawn under "Bản đồ", which takes taps without being a button', () => {
    const opener = button('Bản đồ');
    const hud = screen([opener]);
    const map = screen([]);
    expect(hud.tap(opener, 3_000)).toBe(true);
    expect(map.tap(null, 3_090)).toBe(false);
    expect(map.tap(null, 3_300)).toBe(true);
    expect(hud.tap(opener, 4_000)).toBe(true);
    expect(map.tap(null, 4_090, { x: 600 }), 'another place on the map').toBe(true);
  });

  it('counts for nothing when it slips beside the button, on what was not there before', () => {
    const cross = button('Đóng bản đồ');
    const settings = button('Cài đặt', { ...PLACE, left: 302, right: 502 });
    const map = screen([cross]);
    const topbar = screen([settings]);
    expect(map.tap(cross, 5_000, { x: 298 })).toBe(true);
    expect(topbar.tap(settings, 5_090, { x: 304 })).toBe(false);
  });

  it('counts for nothing beside the button also on one that has come up in the same screen', () => {
    const next = button('Tiếp theo');
    const answer = button('15', { ...PLACE, left: 302, right: 502 });
    const shown = [next];
    const card = screen(shown);
    expect(card.tap(next, 6_000, { x: 298 })).toBe(true);
    shown.splice(0, 1, answer);
    expect(card.tap(answer, 6_090, { x: 304 })).toBe(false);
  });

  it('counts beside the button on the neighbour that stood there all the time', () => {
    const one = button('1');
    const two = button('2', { ...PLACE, left: 302, right: 502 });
    const pad = screen([one, two]);
    expect(pad.tap(one, 7_000, { x: 298 })).toBe(true);
    expect(pad.tap(two, 7_090, { x: 304 })).toBe(true);
  });

  it('counts for nothing however late a busy page gets round to it', () => {
    const leave = button('Về thế giới');
    const daily = button('Luyện tập');
    const level = screen([leave]);
    const hud = screen([daily]);
    expect(level.tap(leave, 8_000, { handledAt: 8_020 })).toBe(true);
    expect(hud.tap(daily, 8_100, { handledAt: 8_460 })).toBe(false);
    expect(hud.tap(daily, 8_500, { handledAt: 8_510 }), 'a tap of its own').toBe(true);
  });

  it('counts for nothing also when the finger rested on the first button for longer', () => {
    const opener = button('Bài học');
    const next = button('Học tiếp');
    const hud = screen([opener]);
    const dialog = screen([next]);
    expect(hud.tap(opener, 8_700, { handledAt: 8_820 })).toBe(true);
    expect(dialog.tap(next, 8_880, { handledAt: 8_930 })).toBe(false);
  });

  it('counts for nothing when both clicks are handled in the same moment', () => {
    const opener = button('Bài học');
    const next = button('Học tiếp');
    const hud = screen([opener]);
    const dialog = screen([next]);
    expect(hud.tap(opener, 9_000, { handledAt: 9_120 })).toBe(true);
    expect(dialog.tap(next, 9_090, { handledAt: 9_120 })).toBe(false);
  });

  it('counts for nothing when the page was busy for longer than a tap is remembered', () => {
    // A page that is free again runs the timers that are overdue before it handles the next click.
    let now = 0;
    const timers: { due: number; run: () => void }[] = [];
    vi.stubGlobal('setTimeout', (run: () => void, ms = 0) => timers.push({ due: now + ms, run }));
    const leave = button('Về thế giới');
    const daily = button('Luyện tập');
    const level = screen([leave]);
    const hud = screen([daily]);
    expect(level.tap(leave, 10_000)).toBe(true);
    now = 1_800;
    for (const { due, run } of [...timers]) if (due <= now) run();
    expect(hud.tap(daily, 10_090, { handledAt: 11_800 })).toBe(false);
  });

  it('is still known when an earlier tap has just been forgotten', () => {
    const lessons = button('Bài học');
    const opener = button('Bản đồ', { ...PLACE, left: 400, right: 500 });
    const region = button('Thành Phố Con Số', { ...PLACE, left: 400, right: 500 });
    const hud = screen([lessons, opener]);
    const map = screen([region]);
    hud.tap(lessons, 12_000);
    vi.advanceTimersByTime(900);
    expect(hud.tap(opener, 12_900, { x: 450 })).toBe(true);
    vi.advanceTimersByTime(110);
    expect(map.tap(region, 13_010, { x: 450 })).toBe(false);
  });

  it('neither follows a link nor folds a row of a list', () => {
    const leave = button('Về thế giới');
    const logo = { ...button('math3d'), href: '/' };
    const level = screen([leave]);
    const topbar = screen([logo]);
    level.tap(leave, 14_000);
    topbar.tap(logo, 14_090);
    expect(topbar.browser.goesOn).toBe(false);
    level.tap(leave, 15_000);
    topbar.tap(null, 15_090);
    expect(topbar.browser.goesOn, 'the row of a list, which is no button').toBe(false);
    topbar.tap(logo, 15_400);
    expect(topbar.browser.goesOn, 'a tap of its own').toBe(true);
  });
});

describe('a tap that is meant', () => {
  it('counts on the same key of a pad that is drawn anew after every digit', () => {
    const shown: object[] = [padKey('1')];
    const pad = screen(shown);
    expect(pad.tap(shown[0] ?? null, 16_000)).toBe(true);
    shown.splice(0, 1, padKey('1'));
    expect(pad.tap(shown[0] ?? null, 16_120)).toBe(true);
    shown.splice(0, 1, padKey('2'));
    expect(pad.tap(shown[0] ?? null, 16_240), 'another key in its place').toBe(false);
  });

  it('counts after a touch that became a scroll', () => {
    const opener = button('Bản đồ');
    const region = button('Thành Phố Con Số');
    const hud = screen([opener]);
    const map = screen([region]);
    hud.tap(opener, 17_000);
    map.scroll(17_140);
    expect(map.tap(region, 17_600, { finger: false })).toBe(true);
  });

  it('is not judged by the finger of the tap before it', () => {
    const opener = button('Bản đồ');
    const region = button('Thành Phố Con Số');
    const hud = screen([opener]);
    const map = screen([region]);
    hud.tap(opener, 18_000);
    expect(map.tap(region, 18_600, { finger: false })).toBe(true);
  });
});

it('a key still counts at once and ends the wait across screens', () => {
  const opener = button('Bài học');
  const next = button('Học tiếp');
  const hud = screen([opener]);
  const dialog = screen([next]);
  expect(hud.tap(opener, 19_000)).toBe(true);
  expect(dialog.tap(next, 19_050, { detail: 0 })).toBe(true);
  expect(dialog.tap(next, 19_100)).toBe(true);
});

it('the button that comes up in another screen says that it rests', () => {
  const opener = button('Bài học');
  const next = button('Học tiếp');
  const shown: object[] = [];
  const hud = screen([opener]);
  screen(shown);
  hud.tap(opener, 20_000);
  shown.push(next);
  vi.advanceTimersByTime(40);
  expect(next.rests()).toBe(true);
  vi.advanceTimersByTime(120);
  expect(next.rests()).toBe(false);
});

it('so does the one in a screen that the tap itself has made', () => {
  const region = button('Vườn Tính Nhẩm');
  const answer = button('Đúng');
  const map = screen([region]);
  map.tap(region, 21_000);
  screen([answer]);
  vi.advanceTimersByTime(40);
  expect(answer.rests()).toBe(true);
  vi.advanceTimersByTime(120);
  expect(answer.rests()).toBe(false);
});

describe('a screen that has left the page', () => {
  it('is no longer asked for its buttons', () => {
    const leave = button('Về thế giới');
    const daily = button('Luyện tập');
    const level = screen([leave]);
    const hud = screen([daily]);
    level.tap(leave, 22_000);
    level.root.isConnected = false;
    level.root.querySelectorAll.mockClear();
    hud.tap(daily, 22_500);
    vi.advanceTimersByTime(100);
    expect(level.root.querySelectorAll).not.toHaveBeenCalled();
  });

  it('is forgotten soon after its last tap, with everything it still holds', () => {
    const leave = button('Về thế giới');
    const level = screen([leave]);
    const hud = screen([]);
    level.tap(leave, 23_000);
    level.root.isConnected = false;
    vi.advanceTimersByTime(1_500);
    // Nothing is left of the tap: another one where it was is not its twin.
    expect(hud.tap(null, 23_090)).toBe(true);
    level.root.isConnected = true;
    level.root.querySelectorAll.mockClear();
    hud.tap(button('Luyện tập'), 24_000);
    expect(level.root.querySelectorAll).not.toHaveBeenCalled();
  });
});
