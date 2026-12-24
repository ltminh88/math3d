import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pressedPlace, restAfterStepChange } from './next-step-rests';

type Tap = { detail: number; clientX: number; clientY: number };
type Hold = (event: Tap & { stopPropagation: () => void }) => void;

/** The tick key of a number pad, and a tap in its middle, on its rim and on the key above it. */
const TICK = { left: 250, right: 300, top: 400, bottom: 444 } as DOMRect;
const ON_IT = { detail: 1, clientX: 275, clientY: 422 };
const ON_ITS_RIM = { detail: 1, clientX: 299, clientY: 401 };
const KEY_ABOVE = { detail: 1, clientX: 275, clientY: 394 };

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
  /** Whether a click gets through to the button. */
  const takes = (tap: Tap): boolean => {
    const stopPropagation = vi.fn();
    for (const hold of held) hold({ ...tap, stopPropagation });
    return stopPropagation.mock.calls.length === 0;
  };
  return { element: element as unknown as HTMLElement, attributes, takes };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('the answers of a step that follows another', () => {
  it('take no second tap on the place just pressed for a moment, and say so', () => {
    const { element, attributes, takes } = answers('.level-layer');
    restAfterStepChange(element, TICK);
    expect(takes(ON_IT)).toBe(false);
    expect(takes(ON_ITS_RIM)).toBe(false);
    expect(attributes.get('aria-disabled')).toBe('true');
    vi.advanceTimersByTime(350);
    expect(takes(ON_IT)).toBe(false);
    vi.advanceTimersByTime(100);
    expect(takes(ON_IT)).toBe(true);
    expect(attributes.has('aria-disabled')).toBe(false);
  });

  it('take a number the child already knows at once, and its tick', () => {
    const { element, attributes, takes } = answers('.level-layer');
    restAfterStepChange(element, TICK);
    expect(takes(KEY_ABOVE)).toBe(true);
    expect(attributes.has('aria-disabled')).toBe(false);
    expect(takes(ON_IT)).toBe(true);
  });

  it('let a key through at once', () => {
    const { element, takes } = answers('.level-layer');
    restAfterStepChange(element, TICK);
    expect(takes({ ...ON_IT, detail: 0 })).toBe(true);
  });

  it('do not rest after a step that no tap has finished', () => {
    const { element, attributes, takes } = answers('.level-layer');
    restAfterStepChange(element, null);
    expect(takes(ON_IT)).toBe(true);
    expect(attributes.size).toBe(0);
  });

  it('take a tap at once on a card outside a level and a dialog', () => {
    const { element, attributes, takes } = answers(null);
    restAfterStepChange(element, TICK);
    expect(takes(ON_IT)).toBe(true);
    expect(attributes.size).toBe(0);
  });
});

describe('the place just pressed', () => {
  const click = (detail: number, button: object | null) =>
    ({ detail, target: { closest: () => button } }) as unknown as MouseEvent;
  const tick = { getBoundingClientRect: () => TICK };

  it('is the button under the finger, not only the point it touched', () => {
    expect(pressedPlace(click(1, tick))).toBe(TICK);
  });

  it('is nowhere for a key, and for a tap beside every button', () => {
    expect(pressedPlace(click(0, tick))).toBeNull();
    expect(pressedPlace(click(1, null))).toBeNull();
  });
});
