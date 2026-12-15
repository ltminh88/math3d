// The redraw watch owes the host one frame when the tab comes back or the
// WebGL context is restored, and detaches both listeners when stopped.
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../ui/game-state', () => ({ gameState: { audio: {} } }));
vi.mock('../../ui/hud', () => ({ refreshHud: vi.fn() }));
vi.mock('../../ui/kit/aria-announcer', () => ({ announce: vi.fn() }));
vi.mock('../../ui/toast-and-persist', () => ({ showToast: vi.fn() }));
vi.mock('../../ui/progress-sync', () => ({
  commitLevelRun: vi.fn(() => Promise.resolve(undefined)),
  connectedStore: () => null,
}));
vi.mock('./level-run-ui', () => ({
  mountLevelRunUi: () => ({ root: {} as HTMLElement, unmount: () => {} }),
}));

const { createLevelHostPorts } = await import('./level-host-ports');

function fakeWorld() {
  const canvasListeners = new Map<string, () => void>();
  const canvas = {
    addEventListener: vi.fn((type: string, fn: () => void) => canvasListeners.set(type, fn)),
    removeEventListener: vi.fn((type: string) => canvasListeners.delete(type)),
  };
  return { world: { renderer: { domElement: canvas } }, canvas, canvasListeners };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('level host ports redraw watch', () => {
  it('owes a redraw on visible and on context restore, then detaches', () => {
    const documentListeners = new Map<string, () => void>();
    const doc = {
      visibilityState: 'hidden',
      addEventListener: vi.fn((type: string, fn: () => void) => documentListeners.set(type, fn)),
      removeEventListener: vi.fn((type: string) => documentListeners.delete(type)),
    };
    vi.stubGlobal('document', doc);
    const { world, canvas, canvasListeners } = fakeWorld();
    const ports = createLevelHostPorts(world as never);
    const onRedraw = vi.fn();
    const stop = ports.watchRedraw?.(onRedraw);
    expect(stop).toBeTypeOf('function');

    documentListeners.get('visibilitychange')?.();
    expect(onRedraw).not.toHaveBeenCalled();
    doc.visibilityState = 'visible';
    documentListeners.get('visibilitychange')?.();
    expect(onRedraw).toHaveBeenCalledOnce();
    canvasListeners.get('webglcontextrestored')?.();
    expect(onRedraw).toHaveBeenCalledTimes(2);

    stop?.();
    expect(doc.removeEventListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    expect(canvas.removeEventListener).toHaveBeenCalledWith(
      'webglcontextrestored',
      expect.any(Function),
    );
    expect(documentListeners.size).toBe(0);
    expect(canvasListeners.size).toBe(0);
  });
});
