// A slipped tap on a picture cell must behave like the plain tap it was
// meant to be: past about 15px the browser sends no click, so without this
// the gesture selects nothing. It must also act on a selection made before
// the slip, exactly as a plain tap on the picture would.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MatchPairsItem } from '../../english/english-types';
import { mountPictureSlipTap } from './pair-link-slip';
import { mountTapPairMatcher } from './tap-pair-matcher';

type Box = { left: number; top: number; right: number; height: number };

class FakeEl {
  children: FakeEl[] = [];
  dataset: Record<string, string> = {};
  attrs = new Map<string, string>();
  disabled = false;
  hidden = false;
  textContent = '';
  className = '';
  type = '';
  lang = '';
  translate = true;
  box: Box = { left: 0, top: 0, right: 560, height: 288 };
  private classes = new Set<string>();
  private listeners = new Map<string, Set<(e: never) => void>>();
  classList = {
    add: (...names: string[]) => {
      for (const n of names) this.classes.add(n);
    },
    remove: (...names: string[]) => {
      for (const n of names) this.classes.delete(n);
    },
    contains: (name: string) => this.classes.has(name),
  };
  append(...els: FakeEl[]) {
    this.children.push(...els);
  }
  appendChild(el: FakeEl) {
    this.children.push(el);
    return el;
  }
  setAttribute(name: string, value: string) {
    this.attrs.set(name, value);
  }
  addEventListener(type: string, fn: (e: never) => void) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)?.add(fn);
  }
  removeEventListener(type: string, fn: (e: never) => void) {
    this.listeners.get(type)?.delete(fn);
  }
  fire(type: string, event: unknown) {
    for (const fn of this.listeners.get(type) ?? []) fn(event as never);
  }
  getBoundingClientRect() {
    const { left, top, right, height } = this.box;
    return { left, top, right, height, width: right - left, bottom: top + height };
  }
  closest(selector: string) {
    return selector.includes('pair-picture') && this.dataset.pairPicture ? this : null;
  }
  remove() {}
  walk(): FakeEl[] {
    return [this, ...this.children.flatMap((c) => c.walk())];
  }
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setup() {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const docListeners = new Map<string, Set<(e: never) => void>>();
  const created: FakeEl[] = [];
  const makeEl = () => {
    const el = new FakeEl();
    created.push(el);
    return el;
  };
  const doc = {
    createElement: makeEl,
    createElementNS: makeEl,
    addEventListener: (type: string, fn: (e: never) => void) => {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type)?.add(fn);
    },
    removeEventListener: (type: string, fn: (e: never) => void) => {
      docListeners.get(type)?.delete(fn);
    },
    elementFromPoint: (x: number, y: number) =>
      created.find(
        (el) =>
          el.dataset.pairPicture &&
          x >= el.box.left &&
          x <= el.box.right &&
          y >= el.box.top &&
          y <= el.box.top + el.box.height,
      ) ?? null,
    defaultView: { addEventListener: () => {}, removeEventListener: () => {} },
  };
  const item: MatchPairsItem = {
    kind: 'match-pairs',
    skillId: 'en-topic-family',
    source: 'own',
    pairs: [
      { word: 'baby', picture: 'baby' },
      { word: 'cat', picture: 'cat' },
    ],
  };
  const hooks = {
    onAttempt: vi.fn(({ word, picture }: { word: string; picture: string }) => ({
      correct: word === picture,
      reveal: false,
    })),
    onSolved: vi.fn(),
  };
  const widget = mountTapPairMatcher(item, hooks as never, {
    glosses: [],
    doc: doc as never,
  });
  const all = (widget.element as unknown as FakeEl).walk();
  const words = new Map<string, FakeEl>();
  const pictures = new Map<string, FakeEl>();
  for (const el of all) {
    if (el.classList.contains('english-pair-word')) words.set(el.textContent, el);
    if (el.classList.contains('english-pair-picture')) {
      pictures.set(el.dataset.pairPicture as string, el);
    }
  }
  [...words.values()].forEach((el, i) => {
    el.box = { left: 0, top: i * 72, right: 272, height: 64 };
  });
  [...pictures.values()].forEach((el, i) => {
    el.box = { left: 288, top: i * 72, right: 560, height: 64 };
  });
  const fireDoc = (type: string, event: unknown) => {
    for (const fn of docListeners.get(type) ?? []) fn(event as never);
  };
  // Press the word cell's centre, slip dx px sideways, release on the cell.
  const slipWord = (word: string, dx: number) => {
    const el = words.get(word) as FakeEl;
    const x = 136;
    const y = el.box.top + 32;
    el.fire('pointerdown', { clientX: x, clientY: y, pointerId: 1, pointerType: 'touch' });
    fireDoc('pointermove', { clientX: x + dx, clientY: y, pointerId: 1, pointerType: 'touch' });
    fireDoc('pointerup', { clientX: x + dx, clientY: y, pointerId: 1, pointerType: 'touch' });
  };
  // Press the picture cell's centre, slip dx px sideways and release. Past
  // about 15px the browser sends no click, so none is fired here; the
  // exactly-once case fires one by hand to prove it is swallowed.
  const slipPicture = (picture: string, dx: number, fromX?: number) => {
    const el = pictures.get(picture) as FakeEl;
    const x = fromX ?? 424;
    const y = el.box.top + 32;
    el.fire('pointerdown', { clientX: x, clientY: y, pointerId: 1, pointerType: 'touch' });
    fireDoc('pointermove', { clientX: x + dx, clientY: y, pointerId: 1, pointerType: 'touch' });
    fireDoc('pointerup', { clientX: x + dx, clientY: y, pointerId: 1, pointerType: 'touch' });
  };
  // A real tap in event order: press, release on the same cell, then click.
  const tap = (el: FakeEl) => {
    const x = (el.box.left + el.box.right) / 2;
    const y = el.box.top + el.box.height / 2;
    el.fire('pointerdown', { clientX: x, clientY: y, pointerId: 1, pointerType: 'touch' });
    fireDoc('pointerup', { clientX: x, clientY: y, pointerId: 1, pointerType: 'touch' });
    el.fire('click', {});
  };
  // Drag a word cell to a point and release there (a real drag, no click).
  const dragWord = (word: string, toX: number, toY: number) => {
    const el = words.get(word) as FakeEl;
    const x = 136;
    const y = el.box.top + 32;
    el.fire('pointerdown', { clientX: x, clientY: y, pointerId: 1, pointerType: 'touch' });
    fireDoc('pointermove', { clientX: toX, clientY: toY, pointerId: 1, pointerType: 'touch' });
    fireDoc('pointerup', { clientX: toX, clientY: toY, pointerId: 1, pointerType: 'touch' });
  };
  return { hooks, words, pictures, slipWord, slipPicture, tap, dragWord };
}

describe('slipped tap on a picture cell', () => {
  it('a 20px slip selects the picture', () => {
    const { pictures, slipPicture } = setup();
    slipPicture('baby', 20);
    expect(pictures.get('baby')?.classList.contains('selected')).toBe(true);
  });

  it('a click following the slip does not toggle the selection back off', () => {
    const { pictures, slipPicture } = setup();
    slipPicture('baby', 20);
    // The click of the same gesture: no new press comes before it.
    pictures.get('baby')?.fire('click', {});
    expect(pictures.get('baby')?.classList.contains('selected')).toBe(true);
  });

  it('word selected, then a 20px slip on its picture matches the pair', () => {
    const { words, pictures, slipPicture, tap } = setup();
    tap(words.get('baby') as FakeEl);
    slipPicture('baby', 20);
    expect(words.get('baby')?.classList.contains('matched')).toBe(true);
    expect(pictures.get('baby')?.classList.contains('matched')).toBe(true);
  });

  it('picture selected, then a slip on the same picture deselects it', () => {
    const { pictures, slipPicture, tap } = setup();
    tap(pictures.get('baby') as FakeEl);
    expect(pictures.get('baby')?.classList.contains('selected')).toBe(true);
    slipPicture('baby', 20);
    expect(pictures.get('baby')?.classList.contains('selected')).toBe(false);
  });

  it('another picture selected, then a slip moves the selection', () => {
    const { pictures, slipPicture, tap } = setup();
    tap(pictures.get('cat') as FakeEl);
    slipPicture('baby', 20);
    expect(pictures.get('baby')?.classList.contains('selected')).toBe(true);
    expect(pictures.get('cat')?.classList.contains('selected')).toBe(false);
  });

  it('a slip past the limit selects nothing', () => {
    const { pictures, slipPicture } = setup();
    slipPicture('baby', 33);
    expect(pictures.get('baby')?.classList.contains('selected')).toBe(false);
  });

  it('a short slip released outside the cell selects nothing', () => {
    const { pictures, slipPicture } = setup();
    // Press near the right edge (cell ends at 560) and slip out of the cell.
    slipPicture('baby', 20, 555);
    expect(pictures.get('baby')?.classList.contains('selected')).toBe(false);
  });
});

// A slipped tap or a real drag sends no click, so its click-suppression flag
// can still be armed when the child taps the other column a moment later.
// That tap is a real one and must not be swallowed by the other column's flag.
describe('a real tap in the other column right after a slip or drag', () => {
  it('slip on the word, then tap its picture 150ms later: the pair matches', () => {
    vi.useFakeTimers();
    const { words, pictures, slipWord, tap } = setup();
    slipWord('baby', 20);
    expect(words.get('baby')?.classList.contains('selected')).toBe(true);
    vi.advanceTimersByTime(150);
    tap(pictures.get('baby') as FakeEl);
    expect(words.get('baby')?.classList.contains('matched')).toBe(true);
    expect(pictures.get('baby')?.classList.contains('matched')).toBe(true);
  });

  it('drag the word onto a wrong picture, then tap another picture 150ms later', () => {
    vi.useFakeTimers();
    const { words, pictures, dragWord, tap } = setup();
    const cat = pictures.get('cat') as FakeEl;
    dragWord('baby', 424, cat.box.top + 32);
    expect(words.get('baby')?.classList.contains('wrong')).toBe(true);
    vi.advanceTimersByTime(150);
    tap(pictures.get('baby') as FakeEl);
    expect(pictures.get('baby')?.classList.contains('selected')).toBe(true);
  });

  it('slip on the picture, then tap its word 150ms later: the pair matches', () => {
    vi.useFakeTimers();
    const { words, pictures, slipPicture, tap } = setup();
    slipPicture('baby', 20);
    expect(pictures.get('baby')?.classList.contains('selected')).toBe(true);
    vi.advanceTimersByTime(150);
    tap(words.get('baby') as FakeEl);
    expect(words.get('baby')?.classList.contains('matched')).toBe(true);
    expect(pictures.get('baby')?.classList.contains('matched')).toBe(true);
  });
});

// The picture slip listener's guard branches, each pinned on its own: the
// hint can lock a pair while a finger rests on its picture, a cancelled
// pointer is not a release, a press that starts on a locked cell or after
// the round ends never selects, and another finger's events are ignored.
describe('picture slip guard branches', () => {
  function setupSlip() {
    const button = new FakeEl();
    button.box = { left: 288, top: 0, right: 560, height: 64 };
    const docListeners = new Map<string, Set<(e: never) => void>>();
    const doc = {
      addEventListener: (type: string, fn: (e: never) => void) => {
        if (!docListeners.has(type)) docListeners.set(type, new Set());
        docListeners.get(type)?.add(fn);
      },
      removeEventListener: (type: string, fn: (e: never) => void) => {
        docListeners.get(type)?.delete(fn);
      },
    };
    let active = true;
    const hooks = {
      isActive: () => active,
      onSlippedPictureTap: vi.fn(),
    };
    mountPictureSlipTap(new Map([['baby', button as never]]), hooks, doc as never);
    const fireDoc = (type: string, event: unknown) => {
      for (const fn of docListeners.get(type) ?? []) fn(event as never);
    };
    const down = (pointerId = 1) =>
      button.fire('pointerdown', { clientX: 424, clientY: 32, pointerId, pointerType: 'touch' });
    const move = (dx: number, pointerId = 1) =>
      fireDoc('pointermove', { clientX: 424 + dx, clientY: 32, pointerId, pointerType: 'touch' });
    const up = (dx: number, pointerId = 1) =>
      fireDoc('pointerup', { clientX: 424 + dx, clientY: 32, pointerId, pointerType: 'touch' });
    const cancel = (dx: number, pointerId = 1) =>
      fireDoc('pointercancel', { clientX: 424 + dx, clientY: 32, pointerId, pointerType: 'touch' });
    return { button, hooks, down, move, up, cancel, setActive: (v: boolean) => (active = v) };
  }

  it('a picture locked while the finger rests on it is not selected on release', () => {
    const { button, hooks, down, move, up } = setupSlip();
    down();
    move(20);
    button.disabled = true;
    up(20);
    expect(hooks.onSlippedPictureTap).not.toHaveBeenCalled();
  });

  it('pointercancel is not a release, and a later pointerup selects nothing', () => {
    const { hooks, down, move, up, cancel } = setupSlip();
    down();
    move(20);
    cancel(20);
    up(20);
    expect(hooks.onSlippedPictureTap).not.toHaveBeenCalled();
  });

  it('a press starting after the round ends never selects, even if it reopens', () => {
    const { hooks, down, move, up, setActive } = setupSlip();
    setActive(false);
    down();
    move(20);
    setActive(true);
    up(20);
    expect(hooks.onSlippedPictureTap).not.toHaveBeenCalled();
  });

  it('a press starting on a locked picture never selects, even if it unlocks', () => {
    const { button, hooks, down, move, up } = setupSlip();
    button.disabled = true;
    down();
    move(20);
    button.disabled = false;
    up(20);
    expect(hooks.onSlippedPictureTap).not.toHaveBeenCalled();
  });

  it("another finger's move and release are ignored; the first finger still selects", () => {
    const { hooks, down, move, up } = setupSlip();
    down(1);
    move(20, 2);
    up(20, 2);
    expect(hooks.onSlippedPictureTap).not.toHaveBeenCalled();
    move(20, 1);
    up(20, 1);
    expect(hooks.onSlippedPictureTap).toHaveBeenCalledTimes(1);
    expect(hooks.onSlippedPictureTap).toHaveBeenCalledWith('baby');
  });
});
