import { describe, expect, it } from 'vitest';
import { shouldRenderWorldFrame } from './world-frame-loop';

const state = (paused: boolean, pausedForHook: boolean) =>
  ({
    paused,
    pausedForHook,
    sparks: [],
    bridge: { children: [] },
  }) as never;

describe('world frame render decision', () => {
  it('draws while unpaused', () => {
    expect(shouldRenderWorldFrame(state(false, false), false, false)).toBe(true);
  });

  it('hook pause draws while touching, skips when settled', () => {
    expect(shouldRenderWorldFrame(state(true, true), false, true)).toBe(true);
    expect(shouldRenderWorldFrame(state(true, true), false, false)).toBe(false);
  });

  it('dialog pause never draws for a touch', () => {
    expect(shouldRenderWorldFrame(state(true, false), false, true)).toBe(false);
  });

  it('a redraw owed draws even while paused', () => {
    expect(shouldRenderWorldFrame(state(true, false), true, false)).toBe(true);
  });
});
