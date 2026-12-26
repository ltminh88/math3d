import { describe, expect, it, vi } from 'vitest';
import { createFirstFrameGate } from './first-frame-gate';

const deferred = () => {
  let resolve!: () => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe('first frame gate', () => {
  it('does not draw while shaders compile, then draws exactly once when ready', async () => {
    const d = deferred();
    const draw = vi.fn();
    const gate = createFirstFrameGate({ compile: () => d.promise, timeoutMs: 4000 });
    expect(gate.tryDraw(draw)).toBe(false);
    expect(draw).not.toHaveBeenCalled();
    d.resolve();
    await Promise.resolve();
    await Promise.resolve();
    expect(gate.tryDraw(draw)).toBe(true);
    expect(draw).toHaveBeenCalledTimes(1);
    expect(gate.tryDraw(draw)).toBe(true);
    expect(draw).toHaveBeenCalledTimes(2);
  });

  it('draws after the timeout even if compiling never finishes', async () => {
    vi.useFakeTimers();
    try {
      const draw = vi.fn();
      const gate = createFirstFrameGate({
        compile: () => new Promise<void>(() => {}),
        timeoutMs: 4000,
      });
      expect(gate.tryDraw(draw)).toBe(false);
      vi.advanceTimersByTime(3999);
      expect(gate.tryDraw(draw)).toBe(false);
      vi.advanceTimersByTime(1);
      expect(gate.tryDraw(draw)).toBe(true);
      expect(draw).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('draws when compiling fails', async () => {
    const d = deferred();
    const draw = vi.fn();
    const gate = createFirstFrameGate({ compile: () => d.promise, timeoutMs: 4000 });
    expect(gate.tryDraw(draw)).toBe(false);
    d.reject(new Error('nope'));
    await Promise.resolve();
    await Promise.resolve();
    expect(gate.tryDraw(draw)).toBe(true);
    expect(draw).toHaveBeenCalledTimes(1);
  });

  it('draws the old way when compiling throws at once', () => {
    const draw = vi.fn();
    const gate = createFirstFrameGate({
      compile: () => {
        throw new Error('nope');
      },
      timeoutMs: 4000,
    });
    expect(gate.tryDraw(draw)).toBe(true);
    expect(draw).toHaveBeenCalledTimes(1);
  });

  it('starts compiling only once', () => {
    const compile = vi.fn(() => new Promise<void>(() => {}));
    const gate = createFirstFrameGate({ compile, timeoutMs: 4000 });
    gate.tryDraw(() => {});
    gate.tryDraw(() => {});
    expect(compile).toHaveBeenCalledTimes(1);
  });
});
