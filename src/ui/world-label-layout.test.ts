// Unit tests for the layout caches in world-label-layout.ts: label sizes are cached
// and re-measured only when the text changes, the window resizes, or the web font
// loads; blocker boxes are re-measured only when the HUD chrome changes — never on a
// world-label hide/show, and never by re-observing an unchanged element set.
// The module runs in the node test environment, so the DOM and the observers are
// fakes that count calls instead of a real browser.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** Counts observe/unobserve/disconnect and lets the test fire the callback. */
class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  observed: unknown[] = [];
  unobserved: unknown[] = [];
  disconnectCalls = 0;
  private callback: ResizeObserverCallback;
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    FakeResizeObserver.instances.push(this);
  }
  observe(target: Element): void {
    this.observed.push(target);
  }
  unobserve(target: Element): void {
    this.unobserved.push(target);
    this.observed = this.observed.filter((el) => el !== target);
  }
  disconnect(): void {
    this.disconnectCalls += 1;
    this.observed = [];
  }
  fire(): void {
    this.callback([], this as unknown as ResizeObserver);
  }
}

/** Counts observe calls and lets the test fire the callback with fake records. */
class FakeMutationObserver {
  static instances: FakeMutationObserver[] = [];
  observed: Array<{ target: Node; options?: MutationObserverInit }> = [];
  private callback: MutationCallback;
  constructor(callback: MutationCallback) {
    this.callback = callback;
    FakeMutationObserver.instances.push(this);
  }
  observe(target: Node, options?: MutationObserverInit): void {
    this.observed.push({ target, options });
  }
  disconnect(): void {}
  takeRecords(): MutationRecord[] {
    return [];
  }
  fire(records: MutationRecord[]): void {
    this.callback(records, this as unknown as MutationObserver);
  }
}

/** Stand-in for an HTMLElement: only the members the layout module touches. */
class FakeElement {
  id = '';
  textContent = '';
  children: FakeElement[] = [];
  rectCalls = 0;
  hiddenLog: boolean[] = [];
  private _hidden = false;
  private _w = 0;
  private _h = 0;
  private _x = 0;
  private _y = 0;
  private queryMap = new Map<string, FakeElement>();
  private queryAllMap = new Map<string, FakeElement[]>();

  get hidden(): boolean {
    return this._hidden;
  }
  set hidden(v: boolean) {
    this.hiddenLog.push(v);
    this._hidden = v;
  }
  /** A hidden element reports 0x0, like a real one. */
  get offsetWidth(): number {
    return this._hidden ? 0 : this._w;
  }
  get offsetHeight(): number {
    return this._hidden ? 0 : this._h;
  }
  setSize(w: number, h: number, x = 0, y = 0): void {
    this._w = w;
    this._h = h;
    this._x = x;
    this._y = y;
  }
  getBoundingClientRect(): { x: number; y: number; width: number; height: number } {
    this.rectCalls += 1;
    return { x: this._x, y: this._y, width: this._w, height: this._h };
  }
  querySelector(sel: string): FakeElement | null {
    return this.queryMap.get(sel) ?? null;
  }
  setQuery(sel: string, el: FakeElement | null): void {
    if (el) this.queryMap.set(sel, el);
    else this.queryMap.delete(sel);
  }
  querySelectorAll(sel: string): FakeElement[] {
    return this.queryAllMap.get(sel) ?? [];
  }
  setQueryAll(sel: string, els: FakeElement[]): void {
    this.queryAllMap.set(sel, els);
  }
}

/** Stand-in for document.fonts: a controllable ready promise and loadingdone. */
class FakeFontFaceSet {
  ready: Promise<void>;
  private resolveReady!: () => void;
  loadingdoneListeners: Array<() => void> = [];
  constructor() {
    this.ready = new Promise<void>((resolve) => {
      this.resolveReady = resolve;
    });
  }
  resolve(): void {
    this.resolveReady();
  }
  addEventListener(type: string, listener: () => void): void {
    if (type === 'loadingdone') this.loadingdoneListeners.push(listener);
  }
  fireLoadingDone(): void {
    for (const listener of this.loadingdoneListeners) listener();
  }
}

/** Stand-in for window: only the resize listener the layout module registers. */
class FakeWindow {
  resizeListeners: Array<() => void> = [];
  addEventListener(type: string, listener: () => void): void {
    if (type === 'resize') this.resizeListeners.push(listener);
  }
  fireResize(): void {
    for (const listener of this.resizeListeners) listener();
  }
}

function asEl(el: FakeElement): HTMLElement {
  return el as unknown as HTMLElement;
}

/** The ResizeObserver the module created; throws a clear error if there is none. */
function firstResizeObserver(): FakeResizeObserver {
  const observer = FakeResizeObserver.instances[0];
  if (!observer) throw new Error('expected a ResizeObserver to be created');
  return observer;
}

/** The MutationObserver the module created; throws a clear error if there is none. */
function firstMutationObserver(): FakeMutationObserver {
  const observer = FakeMutationObserver.instances[0];
  if (!observer) throw new Error('expected a MutationObserver to be created');
  return observer;
}

async function freshModule(): Promise<typeof import('./world-label-layout')> {
  vi.resetModules();
  return import('./world-label-layout');
}

describe('world-label-layout', () => {
  let hud: FakeElement;
  let hudLeft: FakeElement;
  let bottomBar: FakeElement;
  let touchControls: FakeElement;
  let minimap: FakeElement;
  let interact: FakeElement;
  let questCard: FakeElement;
  let questToggle: FakeElement;
  let openDaily: FakeElement;
  let fonts: FakeFontFaceSet;
  let fakeWindow: FakeWindow;

  beforeEach(() => {
    FakeResizeObserver.instances = [];
    FakeMutationObserver.instances = [];
    hud = new FakeElement();
    hud.id = 'hud';
    hudLeft = new FakeElement();
    bottomBar = new FakeElement();
    touchControls = new FakeElement();
    minimap = new FakeElement();
    minimap.id = 'minimap';
    interact = new FakeElement();
    interact.id = 'interact';
    // The quest panel body is an info panel (not a blocker); its title button and the
    // daily-practice button below it are touchable, so they are blockers.
    questCard = new FakeElement();
    questCard.id = 'quest-card';
    questCard.setSize(270, 270, 24, 182);
    questToggle = new FakeElement();
    questToggle.id = 'quest-toggle';
    questToggle.setSize(270, 44, 24, 182);
    openDaily = new FakeElement();
    openDaily.id = 'open-daily';
    openDaily.setSize(270, 44, 24, 464);
    hudLeft.children = [questCard, openDaily];
    hudLeft.setQueryAll('button, a, [role="button"]', [questToggle, openDaily]);
    hud.setQuery('.hud-left', hudLeft);
    hud.setQuery('.bottom-bar', bottomBar);
    hud.setQuery('#touch-controls', touchControls);
    hud.setQuery('#minimap', minimap);
    hud.setQuery('#interact', interact);
    fonts = new FakeFontFaceSet();
    fakeWindow = new FakeWindow();
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    vi.stubGlobal('MutationObserver', FakeMutationObserver);
    vi.stubGlobal('document', {
      getElementById: (id: string) => (id === 'hud' ? (hud as unknown as HTMLElement) : null),
      fonts: fonts as unknown as FontFaceSet,
    } as unknown as Document);
    vi.stubGlobal('window', fakeWindow as unknown as Window);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  describe('labelSize cache', () => {
    it('measures once and reuses the size while the text is unchanged', async () => {
      const mod = await freshModule();
      const label = new FakeElement();
      label.textContent = 'Milo';
      label.setSize(100, 40);
      expect(mod.labelSize(asEl(label))).toEqual({ w: 100, h: 40 });
      label.setSize(200, 80);
      expect(mod.labelSize(asEl(label))).toEqual({ w: 100, h: 40 });
    });

    it('re-measures when the text changes', async () => {
      const mod = await freshModule();
      const label = new FakeElement();
      label.textContent = 'Cầu 1/6';
      label.setSize(100, 40);
      expect(mod.labelSize(asEl(label))).toEqual({ w: 100, h: 40 });
      label.textContent = 'Cầu 2/6';
      label.setSize(120, 40);
      expect(mod.labelSize(asEl(label))).toEqual({ w: 120, h: 40 });
    });

    it('re-measures after a window resize', async () => {
      const mod = await freshModule();
      mod.ensureHudWatchers();
      const label = new FakeElement();
      label.textContent = 'Milo';
      label.setSize(100, 40);
      expect(mod.labelSize(asEl(label))).toEqual({ w: 100, h: 40 });
      label.setSize(90, 40);
      fakeWindow.fireResize();
      expect(mod.labelSize(asEl(label))).toEqual({ w: 90, h: 40 });
    });

    it('measures a hidden label by unhiding it briefly and restores hidden', async () => {
      const mod = await freshModule();
      const label = new FakeElement();
      label.textContent = 'Milo';
      label.setSize(100, 40);
      label.hidden = true;
      label.hiddenLog = [];
      expect(mod.labelSize(asEl(label))).toEqual({ w: 100, h: 40 });
      expect(label.hidden).toBe(true);
      expect(label.hiddenLog).toEqual([false, true]);
    });

    it('re-measures when the web font finishes loading', async () => {
      const mod = await freshModule();
      mod.ensureHudWatchers();
      const label = new FakeElement();
      label.textContent = 'Milo';
      label.setSize(100, 40);
      expect(mod.labelSize(asEl(label))).toEqual({ w: 100, h: 40 });
      label.setSize(110, 40);
      fonts.resolve();
      await Promise.resolve();
      await Promise.resolve();
      expect(mod.labelSize(asEl(label))).toEqual({ w: 110, h: 40 });
    });

    it('re-measures on the font loadingdone event', async () => {
      const mod = await freshModule();
      mod.ensureHudWatchers();
      const label = new FakeElement();
      label.textContent = 'Milo';
      label.setSize(100, 40);
      expect(mod.labelSize(asEl(label))).toEqual({ w: 100, h: 40 });
      label.setSize(115, 40);
      fonts.fireLoadingDone();
      expect(mod.labelSize(asEl(label))).toEqual({ w: 115, h: 40 });
    });
  });

  describe('blocker boxes', () => {
    it('collects only the touchable elements, not the info-panel bodies', async () => {
      const mod = await freshModule();
      mod.ensureHudWatchers();
      expect(mod.getBlockerBoxes()).toEqual([
        { x: 24, y: 182, w: 270, h: 44 },
        { x: 24, y: 464, w: 270, h: 44 },
      ]);
    });

    it('a label over the quest-card body, touching no button, still shows', async () => {
      const { decideHiddenByOverlap } = await import('./world-label-box');
      const mod = await freshModule();
      mod.ensureHudWatchers();
      const boxes = mod.getBlockerBoxes();
      expect(boxes).not.toContainEqual({ x: 24, y: 182, w: 270, h: 270 });
      // The west-bank signpost label lands here: inside the quest-card body, below its
      // title button and above the daily-practice button.
      const signpostBox = { x: 128, y: 358, w: 165, h: 45 };
      expect(decideHiddenByOverlap(signpostBox, boxes, false)).toBe(false);
      // The same label moved onto the title button is hidden.
      const onToggleBox = { x: 128, y: 190, w: 165, h: 45 };
      expect(decideHiddenByOverlap(onToggleBox, boxes, false)).toBe(true);
    });

    it('does not re-observe elements when the blocker set is unchanged', async () => {
      const mod = await freshModule();
      mod.ensureHudWatchers();
      const observer = firstResizeObserver();
      expect(observer.observed).toHaveLength(2);
      expect(observer.disconnectCalls).toBe(0);
      observer.fire();
      expect(observer.observed).toHaveLength(2);
      expect(observer.unobserved).toHaveLength(0);
      expect(observer.disconnectCalls).toBe(0);
    });

    it('unobserves elements that leave and observes elements that join', async () => {
      const mod = await freshModule();
      mod.ensureHudWatchers();
      const observer = firstResizeObserver();
      const replacement = new FakeElement();
      replacement.id = 'open-lesson';
      replacement.setSize(130, 44, 24, 520);
      hudLeft.setQueryAll('button, a, [role="button"]', [questToggle, replacement]);
      firstMutationObserver().fire([]);
      expect(observer.unobserved).toContain(openDaily as unknown as Element);
      expect(observer.observed).toContain(replacement as unknown as Element);
      expect(mod.getBlockerBoxes()).toEqual([
        { x: 24, y: 182, w: 270, h: 44 },
        { x: 24, y: 520, w: 130, h: 44 },
      ]);
    });

    it('re-measures the button after #quest-card when the quest card collapses', async () => {
      const mod = await freshModule();
      mod.ensureHudWatchers();
      // Collapsing #quest-card only toggles a class, which moves the buttons after
      // it without resizing them — so the .hud-left watch must include class
      // changes, or their boxes would stay at the old position.
      const hudLeftWatch = firstMutationObserver().observed.find(
        (o) => o.target === (hudLeft as unknown as Node),
      );
      expect(hudLeftWatch?.options?.attributeFilter).toContain('class');
      // Collapse moves the daily-practice button up (it does not resize).
      openDaily.setSize(270, 44, 24, 340);
      firstMutationObserver().fire([]);
      expect(mod.getBlockerBoxes()).toEqual([
        { x: 24, y: 182, w: 270, h: 44 },
        { x: 24, y: 340, w: 270, h: 44 },
      ]);
    });

    it('does not re-measure blockers when a world label changes class', async () => {
      const mod = await freshModule();
      mod.ensureHudWatchers();
      const worldLabel = new FakeElement();
      worldLabel.textContent = 'Hang Đố Vui';
      worldLabel.setSize(165, 45);
      // World labels are children of #hud, not of the watched chrome, so a class
      // change on one fires no callback in a real browser — nothing re-measures.
      const mutationTargets = firstMutationObserver().observed.map((o) => o.target);
      expect(mutationTargets).not.toContain(hud as unknown as Node);
      expect(mutationTargets).not.toContain(worldLabel as unknown as Node);
      expect(hudLeft.children).not.toContain(worldLabel);
      const rectCallsBefore = questToggle.rectCalls;
      expect(mod.getBlockerBoxes()).toEqual([
        { x: 24, y: 182, w: 270, h: 44 },
        { x: 24, y: 464, w: 270, h: 44 },
      ]);
      expect(questToggle.rectCalls).toBe(rectCallsBefore);
    });

    it('does not watch #hud itself, only the HUD chrome', async () => {
      const mod = await freshModule();
      mod.ensureHudWatchers();
      const mutationObserver = firstMutationObserver();
      const targets = mutationObserver.observed.map((o) => o.target);
      expect(targets).not.toContain(hud as unknown as Node);
      expect(targets).toContain(hudLeft as unknown as Node);
      expect(targets).toContain(bottomBar as unknown as Node);
      expect(targets).toContain(touchControls as unknown as Node);
      expect(targets).toContain(minimap as unknown as Node);
      expect(targets).toContain(interact as unknown as Node);
    });

    it('does not re-measure blockers when a world label changes hidden or text', async () => {
      const mod = await freshModule();
      mod.ensureHudWatchers();
      const worldLabel = new FakeElement();
      worldLabel.textContent = 'Hang Đố Vui';
      worldLabel.setSize(165, 45);
      // The observer never watches the label (or #hud, its parent), so in a real
      // browser this change fires no callback at all — nothing re-measures.
      const mutationTargets = firstMutationObserver().observed.map((o) => o.target);
      expect(mutationTargets).not.toContain(worldLabel as unknown as Node);
      const observer = firstResizeObserver();
      const rectCallsBefore = questToggle.rectCalls;
      const observedBefore = observer.observed.length;
      worldLabel.hidden = true;
      worldLabel.textContent = 'Hang Đố Vui (mới)';
      expect(mod.getBlockerBoxes()).toEqual([
        { x: 24, y: 182, w: 270, h: 44 },
        { x: 24, y: 464, w: 270, h: 44 },
      ]);
      expect(questToggle.rectCalls).toBe(rectCallsBefore);
      expect(observer.observed.length).toBe(observedBefore);
      expect(observer.unobserved).toHaveLength(0);
    });
  });
});
