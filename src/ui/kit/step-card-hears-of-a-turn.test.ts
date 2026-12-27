// A card brings its step back into sight when the window changes. It hears of that from its first
// frame on, for before it the news may still be of the turn under the question before, and no
// longer once it is gone.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
import { createStepCard } from './step-card';

function fakeElement(): Record<string, unknown> {
  const children: unknown[] = [];
  return {
    classList: { add: () => {}, remove: () => {}, toggle: () => {} },
    setAttribute: () => {},
    addEventListener: () => {},
    append: (...nodes: unknown[]) => void children.push(...nodes),
    appendChild: (node: unknown) => children.push(node),
    replaceChildren: () => {},
    remove: () => {},
    get lastElementChild() {
      return children.at(-1) ?? null;
    },
  };
}

const frames = new Map<number, () => void>();
const listeners = new Set<unknown>();
const view = {
  requestAnimationFrame: (callback: () => void) => {
    frames.set(frames.size + 1, callback);
    return frames.size;
  },
  cancelAnimationFrame: (id: number) => void frames.delete(id),
  addEventListener: (type: string, listener: unknown) => {
    if (type === 'resize') listeners.add(listener);
  },
  removeEventListener: (_type: string, listener: unknown) => void listeners.delete(listener),
};
const nextFrame = () => {
  for (const [id, callback] of [...frames]) {
    frames.delete(id);
    callback();
  }
};

function card() {
  const doc = {
    defaultView: view,
    body: fakeElement(),
    addEventListener: () => {},
    removeEventListener: () => {},
    createElement: fakeElement,
    createTextNode: (text: string) => ({ text }),
  };
  vi.stubGlobal('document', doc);
  return createStepCard(
    {
      skillId: 'add-sub-column',
      tier: 1,
      story: { key: 'story', params: {} },
      steps: [
        {
          kind: 'choice',
          prompt: { key: 'a', params: {} },
          options: [
            { id: 'yes', label: { key: 'yes', params: {} }, correct: true },
            { id: 'no', label: { key: 'no', params: {} }, correct: false },
          ],
        },
      ],
      misconceptions: [],
    } as unknown as ReasoningItem,
    { render: (p) => p.key, onComplete: () => {} },
    doc as unknown as Document,
  );
}

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 0);
});
afterEach(() => {
  frames.clear();
  listeners.clear();
  vi.unstubAllGlobals();
});

describe('a card and the size of the window', () => {
  it('hears of a change from its first frame on, until it is gone', () => {
    const shown = card();
    expect(listeners.size).toBe(0);
    nextFrame();
    expect(listeners.size).toBe(1);
    shown.destroy();
    expect(listeners.size).toBe(0);
  });

  it('never listens when it is gone before its first frame', () => {
    card().destroy();
    nextFrame();
    expect(listeners.size).toBe(0);
  });
});
