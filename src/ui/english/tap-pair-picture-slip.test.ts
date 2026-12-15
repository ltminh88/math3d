// A slipped tap on a picture cell must behave like the plain tap it was
// meant to be: past about 15px the browser sends no click, so without this
// the gesture selects nothing. It must also act on a selection made before
// the slip, exactly as a plain tap on the picture would.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MatchPairsItem } from '../../english/english-types';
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
  closest() {
    return null;
  }
  remove() {}
  walk(): FakeEl[] {
    return [this, ...this.children.flatMap((c) => c.walk())];
  }
}

afterEach(() => {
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
  const doc = {
    createElement: () => new FakeEl(),
    createElementNS: () => new FakeEl(),
    addEventListener: (type: string, fn: (e: never) => void) => {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type)?.add(fn);
    },
    removeEventListener: (type: string, fn: (e: never) => void) => {
      docListeners.get(type)?.delete(fn);
    },
    elementFromPoint: () => null,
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
  const tap = (el: FakeEl) => el.fire('click', {});
  return { hooks, words, pictures, slipWord, slipPicture, tap };
}

describe('slipped tap on a picture cell', () => {
  it('a 20px slip selects the picture', () => {
    const { pictures, slipPicture } = setup();
    slipPicture('baby', 20);
    expect(pictures.get('baby')?.classList.contains('selected')).toBe(true);
  });

  it('a click following the slip does not toggle the selection back off', () => {
    const { pictures, slipPicture, tap } = setup();
    slipPicture('baby', 20);
    tap(pictures.get('baby') as FakeEl);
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
