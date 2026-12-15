// A matched line stays glued to its cells. The pressed word cell sits 2px
// lower (:active transform) when the line is placed at drop, then slides
// back as the match disables it — cell size never changes, so the redraw
// rides the transform transition ending, plus resize for rotations.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountPairLinks } from './pair-link-lines';

type Box = { left: number; top: number; right: number; height: number };
const rect = (b: Box) => ({ ...b, width: b.right - b.left, bottom: b.top + b.height });

function fakeElement(box: Box) {
  const listeners = new Map<string, Set<() => void>>();
  const el = {
    box,
    attrs: new Map<string, string>(),
    dataset: {} as Record<string, string>,
    classList: { add: () => {}, remove: () => {} },
    children: [] as unknown[],
    listeners,
    appendChild(child: unknown) {
      el.children.push(child);
    },
    setAttribute(name: string, value: string) {
      el.attrs.set(name, value);
    },
    getBoundingClientRect: () => rect(el.box),
    addEventListener: (type: string, fn: () => void) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)?.add(fn);
    },
    removeEventListener: (type: string, fn: () => void) => {
      listeners.get(type)?.delete(fn);
    },
    remove: () => {},
    contains: (other: unknown) => other === el,
  };
  return el;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('pair link lines', () => {
  it('redraws when the pressed cell slides back after the match', () => {
    let disconnected = false;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {
          disconnected = true;
        }
      },
    );
    const columns = fakeElement({ left: 0, top: 0, right: 560, height: 216 });
    // Pressed: the :active transform puts the word cell 2px lower.
    const word = fakeElement({ left: 0, top: 78, right: 272, height: 64 });
    const picture = fakeElement({ left: 288, top: 76, right: 560, height: 64 });
    const viewListeners = new Map<string, Set<() => void>>();
    const doc = {
      createElementNS: () => fakeElement({ left: 0, top: 0, right: 0, height: 0 }),
      addEventListener: () => {},
      removeEventListener: () => {},
      defaultView: {
        addEventListener: (type: string, fn: () => void) => {
          if (!viewListeners.has(type)) viewListeners.set(type, new Set());
          viewListeners.get(type)?.add(fn);
        },
        removeEventListener: (type: string, fn: () => void) => {
          viewListeners.get(type)?.delete(fn);
        },
      },
    };
    const links = mountPairLinks(
      columns as never,
      new Map([['baby', word as never]]),
      new Map([['baby', picture as never]]),
      { isActive: () => true, onDragStart: () => {}, onDrop: () => {} },
      doc as never,
    );
    links.link('baby', 'baby');
    const svg = columns.children[0] as ReturnType<typeof fakeElement>;
    const line = svg.children[0] as ReturnType<typeof fakeElement>;
    expect(line.attrs.get('y1')).toBe('110');

    // The match disables the cell and it slides back up 2px; the line
    // follows when the transform transition ends.
    word.box = { left: 0, top: 76, right: 272, height: 64 };
    for (const fn of columns.listeners.get('transitionend') ?? [])
      (fn as (e: unknown) => void)({ propertyName: 'transform' });
    expect(line.attrs.get('y1')).toBe('108');

    // A viewport resize can move the cells without resizing them: the
    // window resize redraws against the new positions.
    word.box = { left: 0, top: 74, right: 272, height: 64 };
    for (const fn of viewListeners.get('resize') ?? []) fn();
    expect(line.attrs.get('y1')).toBe('106');

    links.destroy();
    expect(disconnected).toBe(true);
    expect(viewListeners.get('resize')?.size ?? 0).toBe(0);
    expect(columns.listeners.get('transitionend')?.size ?? 0).toBe(0);
  });
});
