// "Để sau" uncovers the game. The second tap of an eager finger lands on what
// lies there: it must not press it.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { restDoubleTaps } from './kit/next-step-rests';
import { mountSwUpdatePrompt } from './sw-update-prompt';

const PLACE = { left: 200, right: 320, top: 500, bottom: 548 } as DOMRect;

/** An element that remembers what listens to it, and what stands in it. */
class Shown {
  id = '';
  type = '';
  className = '';
  textContent = '';
  hidden = false;
  isConnected = true;
  readonly classList = { add: vi.fn(), remove: vi.fn() };
  readonly buttons: Shown[] = [];
  private readonly listeners = new Map<string, ((event: object) => void)[]>();
  setAttribute(): void {}
  removeAttribute(): void {}
  hasAttribute = () => false;
  getBoundingClientRect = () => PLACE;
  querySelectorAll = () => this.buttons;
  appendChild = (child: Shown) => child;
  focus(): void {}
  closest(): Shown {
    return this;
  }
  addEventListener(type: string, listener: (event: object) => void): void {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }
  hear(type: string, event: object): void {
    for (const listener of this.listeners.get(type) ?? []) listener(event);
  }
}

/** A finger taps `button` of `screen`; whether the tap reaches the button. */
function tap(screen: Shown, button: Shown, at: number): boolean {
  let held = false;
  const stopPropagation = () => {
    held = true;
  };
  const event = { target: button, clientX: 260, clientY: 524, detail: 1, timeStamp: at };
  screen.hear('pointerdown', event);
  screen.hear('click', { ...event, stopPropagation, preventDefault: () => {} });
  if (!held) button.hear('click', event);
  return !held;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'MutationObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('a double tap on "Để sau" presses nothing of the game behind the prompt', () => {
  const root = new Shown();
  const doc = { createElement: () => new Shown() } as unknown as Document;
  const prompt = mountSwUpdatePrompt(root as unknown as HTMLElement, vi.fn(), doc);
  const later = prompt.laterButton as unknown as Shown;
  const hud = new Shown();
  const daily = new Shown();
  hud.buttons.push(daily);
  restDoubleTaps(hud as unknown as HTMLElement);
  prompt.show();
  expect(tap(root, later, 1_000)).toBe(true);
  expect(root.hidden).toBe(true);
  expect(tap(hud, daily, 1_090)).toBe(false);
  expect(tap(hud, daily, 1_400), 'a tap of its own').toBe(true);
});
