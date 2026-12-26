// The answer that stays under a finished step reads like the numbers of its question: "8 087" is
// rounded to "8 000", not to "8000". Below a thousand nothing is grouped.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
import { createStepCard } from './step-card';

const texts: string[] = [];

function fakeElement(tag: string): Record<string, unknown> {
  const children: unknown[] = [];
  const own = (nodes: unknown[]): number => children.push(...nodes);
  const el: Record<string, unknown> = {
    tag,
    className: '',
    children,
    classList: { add: () => {}, remove: () => {}, toggle: () => {} },
    setAttribute: () => {},
    addEventListener: () => {},
    append: (...nodes: unknown[]) => {
      own(nodes);
      if (el.className === 'kit-step__answer')
        texts.push(...nodes.filter((node) => typeof node === 'string'));
    },
    appendChild: (node: unknown) => {
      own([node]);
      return node;
    },
    replaceChildren: () => {},
    remove: () => {},
    get lastElementChild() {
      return children.at(-1) ?? null;
    },
  };
  return el;
}

afterEach(() => {
  texts.length = 0;
  vi.unstubAllGlobals();
});

function shownAnswer(answer: number): string | undefined {
  const doc = {
    body: fakeElement('body'),
    addEventListener: () => {},
    removeEventListener: () => {},
    createElement: fakeElement,
    createTextNode: (text: string) => ({ text }),
  };
  vi.stubGlobal('document', doc);
  vi.stubGlobal('requestAnimationFrame', () => 0);
  const item = {
    skillId: 'sk:test',
    tier: 1,
    story: { key: 'story' },
    steps: [{ kind: 'number', prompt: { key: 'prompt' }, answer }],
    work: [],
  } as unknown as ReasoningItem;
  createStepCard(
    item,
    { render: () => 'x', onComplete: () => {} },
    doc as unknown as Document,
  ).reveal();
  return texts.at(-1);
}

describe('the number under a finished step', () => {
  it.each([
    [8000, '✓\u00a08\u202f000'],
    [77224, '✓\u00a077\u202f224'],
    [100000, '✓\u00a0100\u202f000'],
    [987, '✓\u00a0987'],
    [0, '✓\u00a00'],
  ])('%i reads %s', (answer, shown) => {
    expect(shownAnswer(answer)).toBe(shown);
  });
});
