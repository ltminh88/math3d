// What the box of a question hears of: what opens in it even without a tap, and the empty rooms of
// an ordering board, which give way by their style alone.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { putRight } from './kit/put-right';
import { holdQuestionBox, letQuestionBoxGo, questionBoxAsksAnew } from './question-box-stays-put';

const QUESTION = '<div class="daily-steps"></div>';

/** A dialog `height` px high, in which nothing can be hidden or scrolled. */
class Box extends EventTarget {
  height = 400;
  opened = '';
  readonly style = {
    getPropertyValue: () => this.opened,
    setProperty: (_name: string, value: string) => {
      this.opened = value;
    },
    removeProperty: () => {
      this.opened = '';
    },
  };
  querySelectorAll = (): unknown[] => [];
}
let box = new Box();
/** A board in the box is about to measure where it stands. */
const boardMeasures = (): void => putRight(box as unknown as HTMLElement);
/** What the observers of the page have been told to listen to. */
let heard: MutationObserverInit[] = [];

beforeEach(() => {
  box = new Box();
  heard = [];
  vi.stubGlobal('getComputedStyle', () => ({ height: `${box.height}px` }));
  vi.stubGlobal('addEventListener', () => {});
  vi.stubGlobal(
    'MutationObserver',
    class {
      observe(_part: unknown, options: MutationObserverInit) {
        heard.push(options);
      }
      disconnect() {}
    },
  );
  holdQuestionBox(box as unknown as HTMLElement, QUESTION);
});
afterEach(() => {
  letQuestionBoxGo();
  vi.unstubAllGlobals();
});

describe('the box of a question', () => {
  it('hears of words that come and go anywhere in it, and of parts that are shown and hidden', () => {
    expect(heard).toHaveLength(1);
    expect(heard[0]).toMatchObject({ childList: true, subtree: true });
    expect(heard[0]?.attributeFilter).toEqual(expect.arrayContaining(['class', 'hidden']));
  });

  it('does not hear of its own place, which it writes itself', () => {
    expect(heard[0]?.attributes).toBeUndefined();
    expect(heard[0]?.attributeFilter).not.toContain('style');
  });

  it('measures itself at once for a board that wants to know where it stands', () => {
    box.dispatchEvent(new Event('pointerdown'));
    box.height = 430;
    boardMeasures();
    expect(box.opened).toBe('30px');
  });

  it('asks anew when it is told that a board in it lies differently in another window', () => {
    box.dispatchEvent(new Event('pointerdown'));
    box.height = 430;
    questionBoxAsksAnew();
    expect(box.opened).toBe('0px');
    box.height = 440;
    boardMeasures();
    expect(box.opened).toBe('10px');
  });

  it('has nothing to measure before the first touch, nor once it is let go', () => {
    for (const told of [boardMeasures, questionBoxAsksAnew]) {
      holdQuestionBox(box as unknown as HTMLElement, QUESTION);
      box.height = 430;
      told();
      expect(box.opened).toBe('');
      box.dispatchEvent(new Event('pointerdown'));
      letQuestionBoxGo();
      box.height = 460;
      told();
      expect(box.opened).toBe('');
    }
  });
});
