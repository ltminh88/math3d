// The box of a question keeps its top edge while remarks and hints open in it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Question } from '../quiz/question-types';
import { skillItemHtml } from './daily-skill-item-html';
import { holdQuestionBox, letQuestionBoxGo } from './question-box-stays-put';
import { quizBodyHtml } from './quiz-dialog-templates';

const WINDOW = 800;
/** The sheet leaves 18 px above and below the tallest box. */
const MARGIN = 18;
const TALLEST = WINDOW - 2 * MARGIN;

const PRACTICE = skillItemHtml(0, 15, null);
const EXAM = skillItemHtml(0, 10, null, '1', { exam: true });
const TABLES = quizBodyHtml(
  { a: 7, b: 2, answer: 14, options: [], factKey: 'mul:7x2' } as unknown as Question,
  { bridgeMode: true, bridge: 0, segments: 6 },
);

let height = 0;
let steps = 1;
let resized: (() => void)[] = [];
let page = new EventTarget();

/** The dialog as the code sees it. */
class Box extends EventTarget {
  readonly style = { translate: '' };
  querySelectorAll(): { length: number } {
    return { length: steps };
  }
}
let box = new Box();

const ask = (body: string): void => holdQuestionBox(box as unknown as HTMLElement, body);
const touch = (): boolean => box.dispatchEvent(new Event('pointerdown'));
/** The box takes this height, then the observer speaks. */
function grow(to: number): void {
  height = to;
  for (const tell of resized) tell();
}
/** `22px - 50dvh + 50%` as the browser works it out: `100%` is the height the box has now. */
const inPixels = (sum: string): number =>
  [...sum.matchAll(/(^|[+-]) ?([\d.]+)(px|dvh|%)/g)].reduce((total, [, sign, n, unit]) => {
    const whole = unit === 'px' ? 100 : unit === '%' ? height : WINDOW;
    return total + ((sign === '-' ? -1 : 1) * Number(n) * whole) / 100;
  }, 0);
/** Where the box stands: the layout centres it, `translate` moves it from there. */
function topEdge(): number {
  const written = /^0 max\((.+), min\((.+), (.+)\)\)$/.exec(box.style.translate);
  const [highest = 0, wanted = 0, lowest = 0] = (written ?? []).slice(1).map(inPixels);
  return (WINDOW - height) / 2 + Math.max(highest, Math.min(wanted, lowest));
}
const roomBelow = (): number => WINDOW - MARGIN - height - topEdge();

beforeEach(() => {
  steps = 1;
  resized = [];
  box = new Box();
  page = new EventTarget();
  vi.stubGlobal('innerHeight', WINDOW);
  vi.stubGlobal('innerWidth', 1194);
  vi.stubGlobal('getComputedStyle', () => ({
    height: `${height}px`,
    maxHeight: `${TALLEST}px`,
  }));
  vi.stubGlobal('addEventListener', page.addEventListener.bind(page));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private readonly tell: () => void) {}
      observe() {
        resized.push(this.tell);
      }
      disconnect() {
        resized = resized.filter((one) => one !== this.tell);
      }
    },
  );
});
afterEach(() => {
  letQuestionBoxGo();
  vi.unstubAllGlobals();
});

describe('the box of a question', () => {
  it('stands in the middle until it is touched, however late a picture arrives', () => {
    ask(PRACTICE);
    grow(300);
    expect(topEdge()).toBe(250);
    grow(500);
    expect(topEdge()).toBe(150);
  });

  it('keeps its top edge from the first touch on and rises only by what does not fit', () => {
    for (const type of ['pointerdown', 'click', 'keydown']) {
      ask(PRACTICE);
      grow(400);
      box.dispatchEvent(new Event(type));
      grow(458);
      expect(topEdge(), type).toBe(200);
      grow(620);
      expect(topEdge(), type).toBe(162);
      grow(300);
      expect(topEdge(), type).toBe(162);
    }
  });

  it('stands still in the very layout in which it grows, before the observer speaks', () => {
    ask(PRACTICE);
    grow(400);
    touch();
    height = 458;
    expect(topEdge()).toBe(200);
    height = 620;
    expect(topEdge()).toBe(162);
  });

  it('keeps an edge between two pixels', () => {
    ask(PRACTICE);
    grow(528.21875);
    const before = topEdge();
    expect(before).toBe(135.890625);
    touch();
    height = 561.21875;
    expect(topEdge()).toBe(before);
  });

  it('starts higher where the remark of a wrong answer would not fit below', () => {
    ask(PRACTICE);
    grow(700);
    expect([topEdge(), roomBelow()]).toEqual([22, 60]);
    touch();
    grow(758);
    expect(topEdge()).toBe(22);
    grow(TALLEST);
    expect(topEdge()).toBe(MARGIN);
  });

  it('leaves more room in a question of the tables: its stones open at once', () => {
    ask(TABLES);
    grow(528);
    expect([topEdge(), roomBelow()]).toEqual([64, 190]);
    vi.stubGlobal('innerWidth', 390);
    ask(TABLES);
    grow(491);
    expect([topEdge(), roomBelow()]).toEqual([66, 225]);
  });

  it('gives the next step of a question the same room, and never comes down for it', () => {
    ask(PRACTICE);
    grow(500);
    touch();
    steps = 2;
    grow(640);
    expect([topEdge(), roomBelow()]).toEqual([82, 60]);
    grow(690);
    expect(topEdge()).toBe(82);
    steps = 3;
    grow(400);
    expect(topEdge()).toBe(82);
  });

  it('never leaves the margin of the tallest box', () => {
    for (const body of [PRACTICE, TABLES])
      for (let asked = 200; asked <= TALLEST; asked += 7)
        for (let later = 200; later <= TALLEST; later += 11) {
          ask(body);
          grow(asked);
          const before = topEdge();
          touch();
          grow(later);
          expect(topEdge()).toBeGreaterThanOrEqual(MARGIN);
          expect(roomBelow()).toBeGreaterThanOrEqual(0);
          const needed = Math.max(0, before + later - (WINDOW - MARGIN));
          expect(before - topEdge()).toBe(needed);
        }
  });

  it('is centred again when the device turns, and let go for another dialog', () => {
    ask(PRACTICE);
    grow(400);
    touch();
    grow(500);
    expect(topEdge()).toBe(200);
    page.dispatchEvent(new Event('resize'));
    expect(topEdge()).toBe(150);
    touch();
    grow(560);
    expect(topEdge()).toBe(150);
    ask('<p class="dialog-copy">Chào bạn!</p>');
    expect(box.style.translate).toBe('');
    expect(resized).toEqual([]);
    touch();
    page.dispatchEvent(new Event('resize'));
    expect(box.style.translate).toBe('');
  });

  it('is held in a practice test too, and let go when the dialog closes', () => {
    ask(EXAM);
    grow(400);
    touch();
    grow(500);
    expect(topEdge()).toBe(200);
    letQuestionBoxGo();
    expect([box.style.translate, resized]).toEqual(['', []]);
  });
});
