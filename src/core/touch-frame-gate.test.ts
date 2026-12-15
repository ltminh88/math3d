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
    const gate = createTouchFrameGate(win as never);
    expect(gate.needsFrame(1000)).toBe(false);
    win.fire('pointerdown', 1);
    expect(gate.needsFrame(1000)).toBe(true);
    win.fire('pointerup', 1);
    // The grace runs from the lift; the gate reads its own clock via the
    // event time the test injects through needsFrame's argument base.
    expect(gate.needsFrame(performance.now() + TOUCH_FRAME_GRACE_MS - 1)).toBe(true);
    expect(gate.needsFrame(performance.now() + TOUCH_FRAME_GRACE_MS + 50)).toBe(false);
    gate.dispose();
  });

  it('counts multiple fingers and handles cancel', () => {
    const win = fakeWindow();
    const gate = createTouchFrameGate(win as never);
    win.fire('pointerdown', 1);
    win.fire('pointerdown', 2, 'pen');
    win.fire('pointerup', 1);
    expect(gate.needsFrame(performance.now() + TOUCH_FRAME_GRACE_MS + 50)).toBe(true);
    win.fire('pointercancel', 2, 'pen');
    expect(gate.needsFrame(performance.now() + TOUCH_FRAME_GRACE_MS + 50)).toBe(false);
    gate.dispose();
  });

  it('ignores the mouse and removes its listeners on dispose', () => {
    const win = fakeWindow();
    const gate = createTouchFrameGate(win as never);
    win.fire('pointerdown', 1, 'mouse');
    expect(gate.needsFrame(performance.now())).toBe(false);
    gate.dispose();
    for (const set of win.listeners.values()) expect(set.size).toBe(0);
  });
});
