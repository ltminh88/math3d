import { describe, expect, it, vi } from 'vitest';
import { watchReadable } from './readable-picture';

describe('readable picture labels', () => {
  it('writes the font size that comes out at 10 px, and follows the picture', () => {
    const setProperty = vi.fn();
    const svg = {
      isConnected: true,
      viewBox: { baseVal: { width: 300, height: 200 } },
      style: { setProperty },
      dataset: {},
    } as unknown as SVGSVGElement;
    let callback: ResizeObserverCallback = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: ResizeObserverCallback) {
          callback = cb;
        }
        observe() {}
        disconnect() {}
      },
    );
    watchReadable(svg);
    expect(svg.dataset).toHaveProperty('readable');
    callback([{ contentRect: { width: 150, height: 200 } } as ResizeObserverEntry], {} as never);
    expect(setProperty).toHaveBeenLastCalledWith('--readable', '20px');
    callback([{ contentRect: { width: 600, height: 400 } } as ResizeObserverEntry], {} as never);
    expect(setProperty).toHaveBeenLastCalledWith('--readable', '5px');
    vi.unstubAllGlobals();
  });

  it('does nothing without ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const svg = {} as SVGSVGElement;
    expect(watchReadable(svg)).toBe(svg);
    vi.unstubAllGlobals();
  });
});
