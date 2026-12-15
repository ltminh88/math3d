import { describe, expect, it } from 'vitest';
import { createTouchFrameGate, TOUCH_FRAME_GRACE_MS } from './touch-frame-gate';

function fakeWindow() {
  const listeners = new Map<string, Set<(e: never) => void>>();
  return {
    listeners,
    addEventListener(type: string, fn: (e: never) => void) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)?.add(fn);
    },
    removeEventListener(type: string, fn: (e: never) => void) {
      listeners.get(type)?.delete(fn);
    },
    fire(type: string, pointerId: number, pointerType = 'touch') {
      for (const fn of listeners.get(type) ?? []) fn({ pointerId, pointerType } as never);
    },
  };
}

describe('touch frame gate', () => {
  it('needs frames while touching and for the grace after lifting', () => {
    const win = fakeWindow();
    let clockMs = 1000;
    const gate = createTouchFrameGate(win as never, () => clockMs);
    expect(gate.needsFrame(clockMs)).toBe(false);
    win.fire('pointerdown', 1);
    expect(gate.needsFrame(clockMs)).toBe(true);
    win.fire('pointerup', 1);
    // The grace runs from the lift at clockMs = 1000: one millisecond
    // before it ends frames are still needed, at its end they are not.
    expect(gate.needsFrame(1000 + TOUCH_FRAME_GRACE_MS - 1)).toBe(true);
    expect(gate.needsFrame(1000 + TOUCH_FRAME_GRACE_MS)).toBe(false);
    clockMs += TOUCH_FRAME_GRACE_MS;
    expect(gate.needsFrame(clockMs)).toBe(false);
    gate.dispose();
  });

  it('counts multiple fingers and handles cancel', () => {
    const win = fakeWindow();
    let clockMs = 1000;
    const gate = createTouchFrameGate(win as never, () => clockMs);
    win.fire('pointerdown', 1);
    win.fire('pointerdown', 2, 'pen');
    win.fire('pointerup', 1);
    clockMs += TOUCH_FRAME_GRACE_MS + 50;
    expect(gate.needsFrame(clockMs)).toBe(true);
    win.fire('pointercancel', 2, 'pen');
    clockMs += TOUCH_FRAME_GRACE_MS;
    expect(gate.needsFrame(clockMs)).toBe(false);
    gate.dispose();
  });

  it('ignores the mouse and removes its listeners on dispose', () => {
    const win = fakeWindow();
    const gate = createTouchFrameGate(win as never, () => 1000);
    win.fire('pointerdown', 1, 'mouse');
    expect(gate.needsFrame(1000)).toBe(false);
    gate.dispose();
    for (const set of win.listeners.values()) expect(set.size).toBe(0);
  });
});
