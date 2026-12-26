// A wrong pick stays marked until the step is done, so the child can see what
// they already tried; tapping it again still counts as a try.
import { describe, expect, it, vi } from 'vitest';

vi.stubGlobal('requestAnimationFrame', (fn: () => void) => fn());

import { createChoiceButtons } from './choice-buttons';
import { createNumberPad } from './number-pad';
import { createVerdictButtons } from './verdict-buttons';

interface FakeEl {
  className: string;
  textContent: string;
  dataset: Record<string, string | undefined>;
  classes: Set<string>;
  classList: {
    add(c: string): void;
    remove(c: string): void;
    toggle(): void;
    contains(c: string): boolean;
  };
  setAttribute(k: string, v: string): void;
  removeAttribute(k: string): void;
  addEventListener(type: string, fn: () => void): void;
  append(...els: FakeEl[]): void;
  appendChild(el: FakeEl): void;
  remove(): void;
  click(): void;
  children: FakeEl[];
}

function fakeDoc(): { doc: Document; made: FakeEl[] } {
  const made: FakeEl[] = [];
  const doc = {
    createElement: () => {
      const el: FakeEl = {
        className: '',
        textContent: '',
        dataset: {},
        classes: new Set(),
        children: [],
        classList: {
          add: (c) => el.classes.add(c),
          remove: (c) => el.classes.delete(c),
          toggle: () => {},
          contains: (c) => el.classes.has(c),
        },
        setAttribute: (k: string, v: string) => {
          if (k === 'data-tried') el.dataset.tried = v;
        },
        removeAttribute: (k: string) => {
          if (k === 'data-tried') delete el.dataset.tried;
        },
        addEventListener: (_t, fn) => {
          el.click = fn;
        },
        append: (...els) => el.children.push(...els),
        appendChild: (child) => el.children.push(child),
        remove: () => {},
        click: () => {},
      };
      made.push(el);
      return el;
    },
    createTextNode: (text: string) => ({ text }),
    addEventListener: () => {},
    activeElement: null,
    body: { appendChild: () => {} },
    querySelector: () => null,
  } as unknown as Document;
  return { doc, made };
}

describe('wrong choice stays marked', () => {
  it('choice: markWrong adds class wrong, re-tap still submits', () => {
    const { doc, made } = fakeDoc();
    const seen: string[] = [];
    const w = createChoiceButtons(
      [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ],
      (c) => seen.push(c.id),
      doc,
    );
    w.markWrong('b');
    const btn = made.find((e) => e.textContent === 'B');
    expect(btn?.classes.has('wrong')).toBe(true);
    btn?.click();
    btn?.click();
    expect(seen).toEqual(['b', 'b']);
  });

  it('verdict: markWrong adds class wrong', () => {
    const { doc, made } = fakeDoc();
    const w = createVerdictButtons(() => {}, doc);
    w.markWrong(false);
    expect(made.find((e) => e.dataset.verdict === 'false')?.classes.has('wrong')).toBe(true);
  });

  it('pad: display text empty, data-tried holds the number, next key clears it', () => {
    const { doc, made } = fakeDoc();
    const pad = createNumberPad({ onSubmit: () => {} }, doc);
    pad.markTried(7);
    const display = made.find((e) => e.className === 'kit-pad__display');
    expect(display?.textContent).toBe('');
    expect(display?.dataset.tried).toBe('7');
    made.find((e) => e.textContent === '3')?.click();
    expect(display?.dataset.tried).toBeUndefined();
    expect(display?.textContent).toBe('3');
  });
});
