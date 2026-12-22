// A blocker measured while its arrive animation scales it down must still
// reserve its full layout size: getBoundingClientRect reports the scaled box,
// so a box cached from it alone is too small until the animation ends and a
// world label beside the card stays visible behind it. The centre does not
// move under the scale, so the full-size box is centred on the rect's centre.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

class FakeElement {
  id = '';
  hidden = false;
  children: FakeElement[] = [];
  private queryMap = new Map<string, FakeElement>();
  constructor(
    private layout: { x: number; y: number; w: number; h: number },
    private scale = 1,
  ) {}
  get offsetWidth(): number {
    return this.hidden ? 0 : this.layout.w;
  }
  get offsetHeight(): number {
    return this.hidden ? 0 : this.layout.h;
  }
  getBoundingClientRect(): { x: number; y: number; width: number; height: number } {
    const { x, y, w, h } = this.layout;
    const width = w * this.scale;
    const height = h * this.scale;
    return { x: x + (w - width) / 2, y: y + (h - height) / 2, width, height };
  }
  querySelector(sel: string): FakeElement | null {
    return this.queryMap.get(sel) ?? null;
  }
  setQuery(sel: string, el: FakeElement): void {
    this.queryMap.set(sel, el);
  }
  addEventListener(): void {}
}

class FakeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

describe('blocker size during a scale animation', () => {
  let hud: FakeElement;
  let topbar: FakeElement;

  beforeEach(() => {
    hud = new FakeElement({ x: 0, y: 0, w: 0, h: 0 });
    hud.id = 'hud';
    for (const sel of ['.hud-left', '.bottom-bar', '#touch-controls']) {
      hud.setQuery(sel, new FakeElement({ x: 0, y: 0, w: 0, h: 0 }));
    }
    topbar = new FakeElement({ x: 0, y: 0, w: 0, h: 0 });
    vi.stubGlobal('ResizeObserver', FakeObserver);
    vi.stubGlobal('MutationObserver', FakeObserver);
    vi.stubGlobal('document', {
      getElementById: (id: string) => (id === 'hud' ? hud : null),
      querySelector: (sel: string) => (sel === '.topbar' ? topbar : null),
      fonts: { ready: Promise.resolve(), addEventListener: () => {} },
    } as unknown as Document);
    vi.stubGlobal('window', { addEventListener: () => {} } as unknown as Window);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('reserves the full layout size, centred, while the card is scaled to 0.85', async () => {
    const areaLabel = new FakeElement({ x: 100, y: 20, w: 200, h: 80 }, 0.85);
    topbar.children = [areaLabel];
    vi.resetModules();
    const mod = await import('./world-label-layout');
    mod.ensureHudWatchers();
    expect(mod.getBlockerBoxes()).toEqual([{ x: 100, y: 20, w: 200, h: 80 }]);
  });

  it('keeps the rect as-is when the element has no transform', async () => {
    const areaLabel = new FakeElement({ x: 100, y: 20, w: 200, h: 80 });
    topbar.children = [areaLabel];
    vi.resetModules();
    const mod = await import('./world-label-layout');
    mod.ensureHudWatchers();
    expect(mod.getBlockerBoxes()).toEqual([{ x: 100, y: 20, w: 200, h: 80 }]);
  });
});
