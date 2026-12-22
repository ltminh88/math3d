// Every step carries its own number. The list used to count its rows, and a stylesheet
// that lays a done step out as a flex row takes it out of the count: on phones the
// seventh step of a five-digit sum read "1." again.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
import { createStepCard } from './step-card';

interface Row {
  tag: string;
  value?: number;
}

const rows: Row[] = [];

function fakeElement(tag: string): Record<string, unknown> {
  const children: unknown[] = [];
  const el: Record<string, unknown> & Row = {
    tag,
    children,
    classList: { add: () => {}, remove: () => {}, toggle: () => {} },
    setAttribute: () => {},
    addEventListener: () => {},
    append: (...nodes: unknown[]) => void children.push(...nodes),
    appendChild: (node: unknown) => {
      children.push(node);
      return node;
    },
    replaceChildren: (...nodes: unknown[]) => void children.splice(0, children.length, ...nodes),
    remove: () => {},
    get lastElementChild() {
      return children.at(-1) ?? null;
    },
  };
  if (tag === 'li') rows.push(el);
  return el;
}

afterEach(() => {
  rows.length = 0;
  vi.unstubAllGlobals();
});

describe('step numbers', () => {
  it('each row is given the number of its step', () => {
    const doc = {
      body: fakeElement('body'),
      addEventListener: () => {},
      removeEventListener: () => {},
      createElement: fakeElement,
      createTextNode: (text: string) => ({ text }),
    };
    vi.stubGlobal('document', doc);
    vi.stubGlobal('requestAnimationFrame', () => 0);
    const step = (key: string) => ({
      kind: 'choice' as const,
      prompt: { key, params: {} },
      options: [
        { id: 'yes', label: { key: 'yes', params: {} }, correct: true },
        { id: 'no', label: { key: 'no', params: {} }, correct: false },
      ],
    });
    const card = createStepCard(
      {
        skillId: 'add-sub-column',
        tier: 1,
        story: { key: 'story', params: {} },
        steps: [step('a'), step('b'), step('c')],
        misconceptions: [],
      } as unknown as ReasoningItem,
      { render: (p) => p.key, onComplete: () => {} },
      doc as unknown as Document,
    );
    card.reveal();
    card.reveal();
    expect(rows.map((row) => row.value)).toEqual([1, 2, 3]);
  });
});
