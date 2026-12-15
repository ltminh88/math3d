// A child's tap often slips a little on the glass. Past the 8px drag
// threshold that used to become a drag dropped back on its own word cell:
// the click was swallowed and nothing got selected. A short slip that
// ends back on the same cell now counts as the tap it was meant to be.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mountPairLinks } from './pair-link-lines';

type Box = { left: number; top: number; right: number; height: number };
const rect = (b: Box) => ({ ...b, width: b.right - b.left, bottom: b.top + b.height });

function fakeElement(box: Box) {
  const listeners = new Map<string, Set<(e: never) => void>>();
  const el = {
    box,
    attrs: new Map<string, string>(),
    dataset: {} as Record<string, string>,
    disabled: false,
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
    addEventListener: (type: string, fn: (e: never) => void) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)?.add(fn);
    },
    removeEventListener: (type: string, fn: (e: never) => void) => {
      listeners.get(type)?.delete(fn);
    },
    remove: () => {},
    closest: () => null,
    fire(type: string, event: unknown) {
      for (const fn of listeners.get(type) ?? []) fn(event as never);
    },
  };
  return el;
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
  const columns = fakeElement({ left: 0, top: 0, right: 560, height: 288 });
  const word = fakeElement({ left: 0, top: 76, right: 272, height: 64 });
  const otherWord = fakeElement({ left: 0, top: 148, right: 272, height: 64 });
  const picture = fakeElement({ left: 288, top: 76, right: 560, height: 64 });
  const docListeners = new Map<string, Set<(e: never) => void>>();
  let underPoint: unknown = word;
  const doc = {
    createElementNS: () => fakeElement({ left: 0, top: 0, right: 0, height: 0 }),
    addEventListener: (type: string, fn: (e: never) => void) => {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type)?.add(fn);
    },
    removeEventListener: (type: string, fn: (e: never) => void) => {
      docListeners.get(type)?.delete(fn);
    },
    elementFromPoint: () => underPoint,
    defaultView: { addEventListener: () => {}, removeEventListener: () => {} },
  };
  const hooks = {
    isActive: () => true,
    onDragStart: vi.fn(),
    onDrop: vi.fn(),
    onSlippedTap: vi.fn(),
  };
  const links = mountPairLinks(
    columns as never,
    new Map([
      ['baby', word as never],
      ['cat', otherWord as never],
    ]),
    new Map([['baby', picture as never]]),
    hooks,
    doc as never,
  );
  const fireDoc = (type: string, event: unknown) => {
    for (const fn of docListeners.get(type) ?? []) fn(event as never);
  };
  // Press the centre of the word cell (136, 108), walk the given points,
  // then release at the last one.
  const slip = (points: [number, number][], pointerType = 'touch', startY = 108, startX = 136) => {
    word.fire('pointerdown', { clientX: startX, clientY: startY, pointerId: 1, pointerType });
    for (const [x, y] of points) {
      fireDoc('pointermove', { clientX: x, clientY: y, pointerId: 1, pointerType });
    }
    const [x, y] = points[points.length - 1] as [number, number];
    fireDoc('pointerup', { clientX: x, clientY: y, pointerId: 1, pointerType });
  };
  return {
    hooks,
    links,
    slip,
    setUnderPoint: (el: unknown) => (underPoint = el),
    otherWord,
    word,
    fireDoc,
  };
}

describe('pair link slipped tap', () => {
  it('a 15px slip released inside the cell selects exactly once', () => {
    const { hooks, slip } = setup();
    slip([[151, 108]]);
    expect(hooks.onSlippedTap).toHaveBeenCalledTimes(1);
    expect(hooks.onSlippedTap).toHaveBeenCalledWith('baby');
    expect(hooks.onDrop).not.toHaveBeenCalled();
  });

  it('a 30px slip selects even though the browser sends no click', () => {
    const { hooks, slip } = setup();
    slip([[166, 108]]);
    expect(hooks.onSlippedTap).toHaveBeenCalledTimes(1);
    expect(hooks.onDrop).not.toHaveBeenCalled();
  });

  it('a click after a 15px slip does not select a second time', () => {
    const { hooks, links, slip } = setup();
    slip([[151, 108]]);
    // The matcher asks before honouring the browser click that follows.
    const clickSwallowed = links.consumeSuppressClick();
    const selections = hooks.onSlippedTap.mock.calls.length + (clickSwallowed ? 0 : 1);
    expect(selections).toBe(1);
  });

  it('leaving the cell and coming back past the limit selects nothing', () => {
    const { hooks, slip } = setup();
    slip([
      [216, 108],
      [146, 108],
    ]);
    expect(hooks.onSlippedTap).not.toHaveBeenCalled();
    expect(hooks.onDrop).toHaveBeenCalledWith('baby', null);
  });

  it('a 20px slip released on another word cell behaves as before', () => {
    const { hooks, slip, setUnderPoint, otherWord } = setup();
    setUnderPoint(otherWord);
    // Press near the cell's bottom edge, slip 20px down onto the next cell.
    slip([[136, 158]], 'touch', 138);
    expect(hooks.onSlippedTap).not.toHaveBeenCalled();
    expect(hooks.onDrop).toHaveBeenCalledWith('baby', null);
  });

  it('a mouse drag of 20px released back on the cell selects once', () => {
    const { hooks, slip } = setup();
    slip([[156, 108]], 'mouse');
    expect(hooks.onSlippedTap).toHaveBeenCalledTimes(1);
    expect(hooks.onDrop).not.toHaveBeenCalled();
  });

  it('exactly 32px is still a slipped tap; 33px goes to onDrop', () => {
    const at32 = setup();
    at32.slip([[168, 108]]);
    expect(at32.hooks.onSlippedTap).toHaveBeenCalledTimes(1);
    expect(at32.hooks.onDrop).not.toHaveBeenCalled();
    const at33 = setup();
    at33.slip([[169, 108]]);
    expect(at33.hooks.onSlippedTap).not.toHaveBeenCalled();
    expect(at33.hooks.onDrop).toHaveBeenCalledWith('baby', null);
  });

  it('releasing exactly on the cell edge counts; 1px past it does not', () => {
    const onEdge = setup();
    onEdge.slip([[272, 108]], 'touch', 108, 252);
    expect(onEdge.hooks.onSlippedTap).toHaveBeenCalledTimes(1);
    const pastEdge = setup();
    pastEdge.slip([[273, 108]], 'touch', 108, 253);
    expect(pastEdge.hooks.onSlippedTap).not.toHaveBeenCalled();
    expect(pastEdge.hooks.onDrop).toHaveBeenCalledWith('baby', null);
  });

  it('a word disabled mid-slip is not selected by the release', () => {
    const { hooks, word, fireDoc } = setup();
    word.fire('pointerdown', { clientX: 136, clientY: 108, pointerId: 1, pointerType: 'touch' });
    fireDoc('pointermove', { clientX: 156, clientY: 108, pointerId: 1, pointerType: 'touch' });
    word.disabled = true;
    fireDoc('pointerup', { clientX: 156, clientY: 108, pointerId: 1, pointerType: 'touch' });
    expect(hooks.onSlippedTap).not.toHaveBeenCalled();
    expect(hooks.onDrop).toHaveBeenCalledWith('baby', null);
  });
});
