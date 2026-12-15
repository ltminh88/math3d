// A slipped tap on a word cell must behave like the plain tap it was
// meant to be, including when another cell is already selected: the drag
// threshold clears the selection before anyone knows the gesture was a
// slip, so the matcher has to remember and restore it.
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
  const tap = (el: FakeEl) => el.fire('click', {});
  return { hooks, words, pictures, slipWord, tap };
}

describe('slipped tap with a selection already made', () => {
  it('picture selected, then a 20px slip on its word matches the pair', () => {
    const { words, pictures, slipWord, tap } = setup();
    tap(pictures.get('baby') as FakeEl);
    expect(pictures.get('baby')?.classList.contains('selected')).toBe(true);
    slipWord('baby', 20);
    expect(words.get('baby')?.classList.contains('matched')).toBe(true);
    expect(pictures.get('baby')?.classList.contains('matched')).toBe(true);
  });

  it('word selected, then a slip on the same word deselects it', () => {
    const { words, slipWord, tap } = setup();
    tap(words.get('baby') as FakeEl);
    expect(words.get('baby')?.classList.contains('selected')).toBe(true);
    slipWord('baby', 20);
    expect(words.get('baby')?.classList.contains('selected')).toBe(false);
  });

  it('another word selected, then a slip moves the selection to the slipped word', () => {
    const { words, slipWord, tap } = setup();
    tap(words.get('cat') as FakeEl);
    slipWord('baby', 20);
    expect(words.get('baby')?.classList.contains('selected')).toBe(true);
    expect(words.get('cat')?.classList.contains('selected')).toBe(false);
  });
});
