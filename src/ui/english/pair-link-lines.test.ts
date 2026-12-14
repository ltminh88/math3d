// A matched line stays glued to its cells: when a cell changes size after
// the line is drawn (the matched styling settling, a rotation), the line is
// redrawn against the new boxes, not only when the columns box resizes.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountPairLinks } from './pair-link-lines';

type Box = { left: number; top: number; right: number; height: number };
const rect = (b: Box) => ({ ...b, width: b.right - b.left, bottom: b.top + b.height });

function fakeElement(box: Box) {
  const el = {
    box,
    attrs: new Map<string, string>(),
    dataset: {} as Record<string, string>,
    classList: { add: () => {}, remove: () => {} },
    children: [] as unknown[],
    appendChild(child: unknown) {
      el.children.push(child);
    },
    setAttribute(name: string, value: string) {
      el.attrs.set(name, value);
    },
    getBoundingClientRect: () => rect(el.box),
    addEventListener: () => {},
    remove: () => {},
  };
  return el;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('pair link lines', () => {
  it('redraws when a matched cell changes size', () => {
    const observed: unknown[] = [];
    let onResize: (() => void) | undefined;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          onResize = cb;
        }
        observe(el: unknown) {
          observed.push(el);
        }
        disconnect() {}
      },
    );
    const columns = fakeElement({ left: 0, top: 0, right: 560, height: 216 });
    const word = fakeElement({ left: 0, top: 76, right: 272, height: 68 });
    const picture = fakeElement({ left: 288, top: 76, right: 560, height: 64 });
    const viewListeners = new Map<string, () => void>();
    const doc = {
      createElementNS: () => fakeElement({ left: 0, top: 0, right: 0, height: 0 }),
      addEventListener: () => {},
      removeEventListener: () => {},
      defaultView: {
        addEventListener: (type: string, fn: () => void) => viewListeners.set(type, fn),
        removeEventListener: (type: string) => viewListeners.delete(type),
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

    // The matched styling settles: the word cell shrinks to its final size.
    word.box = { left: 0, top: 76, right: 272, height: 64 };
    expect(observed).toContain(word);
    expect(observed).toContain(picture);
    onResize?.();
    expect(line.attrs.get('y1')).toBe('108');

    // A viewport resize can move the cells without resizing them or the
    // columns box: the window resize redraws against the new positions.
    word.box = { left: 0, top: 74, right: 272, height: 64 };
    viewListeners.get('resize')?.();
    expect(line.attrs.get('y1')).toBe('106');
    links.destroy();
    expect(viewListeners.size).toBe(0);
  });
});
