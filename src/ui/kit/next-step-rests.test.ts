import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { restAfterStepChange } from './next-step-rests';

type Hold = (event: { detail: number; stopPropagation: () => void }) => void;

/** The answers of a new step, `where` they stand on the page. */
function answers(where: string | null) {
  const held = new Set<Hold>();
  const attributes = new Map<string, string>();
  const element = {
    closest: () => where,
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    removeAttribute: (name: string) => attributes.delete(name),
    addEventListener: (_type: string, hold: Hold) => held.add(hold),
    removeEventListener: (_type: string, hold: Hold) => held.delete(hold),
  };
  /** Whether a click gets through to the button; a key or a script clicks with `detail` 0. */
  const click = (detail: number): boolean => {
    const stopPropagation = vi.fn();
    for (const hold of held) hold({ detail, stopPropagation });
    return stopPropagation.mock.calls.length === 0;
  };
  return { element: element as unknown as HTMLElement, attributes, click };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('the answers of a step that follows another', () => {
  it('take no tap for a moment, and say so', () => {
    const { element, attributes, click } = answers('.level-layer');
    restAfterStepChange(element);
    expect(click(1)).toBe(false);
    expect(attributes.get('aria-disabled')).toBe('true');
    vi.advanceTimersByTime(350);
    expect(click(1)).toBe(false);
    vi.advanceTimersByTime(100);
    expect(click(1)).toBe(true);
    expect(attributes.has('aria-disabled')).toBe(false);
  });

  it('let a key through at once', () => {
    const { element, click } = answers('.level-layer');
    restAfterStepChange(element);
    expect(click(0)).toBe(true);
  });

  it('take a tap at once on a card outside a level and a dialog', () => {
    const { element, attributes, click } = answers(null);
    restAfterStepChange(element);
    expect(click(1)).toBe(true);
    expect(attributes.size).toBe(0);
  });
});
