// The big map redraws on change, for its pulse at most ten times a second, and
// not at all while the circle stands still under reduced motion.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMapRedraw } from './map-redraw-when-changed';

function withMotion(reduced: boolean, fonts?: { ready: Promise<unknown> }) {
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  vi.stubGlobal('document', { fonts: fonts && { ...fonts, addEventListener: () => {} } });
  vi.stubGlobal('performance', { now: () => 0 });
  return createMapRedraw();
}

afterEach(() => vi.unstubAllGlobals());

describe('when the big map redraws', () => {
  it('draws what changed, then stands still under reduced motion', () => {
    const redraw = withMotion(true);
    expect(redraw.due('a', 0)).toBe(true);
    redraw.drawn('a', 0);
    expect(redraw.due('a', 60_000)).toBe(false);
    expect(redraw.due('b', 60_000)).toBe(true);
    redraw.forget();
    expect(redraw.due('b', 60_000)).toBe(true);
  });

  it('a change never waits for the pulse', () => {
    const redraw = withMotion(false);
    redraw.drawn('a', 1000);
    expect(redraw.due('b', 1001)).toBe(true);
  });

  it('waits five slow frames between pulses on a slow machine', () => {
    const redraw = withMotion(false);
    redraw.drawn('a', 0);
    // Frames land every 200 ms: the pulse waits 5 × 200 ms, not 100 ms.
    for (const at of [200, 400, 600, 800]) expect(redraw.due('a', at)).toBe(false);
    expect(redraw.due('a', 1000)).toBe(true);
  });

  it('pulses every 100 ms when frames are fast', () => {
    const redraw = withMotion(false);
    redraw.drawn('a', 0);
    for (const at of [16, 32, 48, 64, 80, 96]) expect(redraw.due('a', at)).toBe(false);
    expect(redraw.due('a', 112)).toBe(true);
  });

  it('a minute in another app does not still the circle for minutes', () => {
    const redraw = withMotion(false);
    redraw.drawn('a', 0);
    expect(redraw.due('a', 60_000)).toBe(true);
  });

  it('draws again when the font arrives late', async () => {
    let arrive = () => {};
    const ready = new Promise<void>((resolve) => {
      arrive = resolve;
    });
    const redraw = withMotion(true, { ready });
    redraw.drawn('a', 0);
    expect(redraw.due('a', 1000)).toBe(false);
    arrive();
    await ready;
    await Promise.resolve();
    expect(redraw.due('a', 1000)).toBe(true);
    redraw.drawn('a', 1000);
    expect(redraw.due('a', 2000)).toBe(false);
  });
});
