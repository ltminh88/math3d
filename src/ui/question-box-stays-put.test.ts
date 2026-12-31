// The box of a question stands where the question put it while remarks and hints open in it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Question } from '../quiz/question-types';
import { skillItemHtml } from './daily-skill-item-html';
import { holdQuestionBox, letQuestionBoxGo } from './question-box-stays-put';
import { quizBodyHtml } from './quiz-dialog-templates';

let WINDOW = 800;
/** The sheet leaves this many px above and below the tallest box. */
let MARGIN = 18;
const tallest = (): number => WINDOW - 2 * MARGIN;

const PRACTICE = skillItemHtml(0, 15, null);
const EXAM = skillItemHtml(0, 10, null, '1', { exam: true });
const TABLES = quizBodyHtml(
  { a: 7, b: 2, answer: 14, options: [], factKey: 'mul:7x2' } as unknown as Question,
  { bridgeMode: true, bridge: 0, segments: 6 },
);

class Part {
  readonly style = { display: '' };
  constructor(public height = 0) {}
}
/** The dialog as the code sees it: a question, and what has opened below it. */
class Box extends EventTarget {
  readonly style = { translate: '' };
  /** The question by itself; the remark and the hint come on top of it. */
  asking = 0;
  steps = 1;
  done = 0;
  readonly remark = new Part();
  readonly hint = new Part();
  readonly list = { scrollTop: 0 };
  shown(): Part[] {
    return [this.remark, this.hint].filter(({ style }) => style.display !== 'none');
  }
  /** A list has less to scroll while parts of it are hidden: a layout pulls it back. */
  layout(): { height: string; maxHeight: string } {
    this.list.scrollTop = Math.min(this.list.scrollTop, this.shown().length === 2 ? 40 : 0);
    return { height: `${this.height}px`, maxHeight: `${tallest()}px` };
  }
  get height(): number {
    const opened = this.shown().reduce((sum, part) => sum + part.height, 0);
    return Math.min(this.asking + opened, tallest());
  }
  querySelectorAll(parts: string): unknown[] {
    if (parts.includes('.feedback')) return [this.remark, this.hint];
    if (parts.includes('.daily-steps')) return [this.list];
    expect(parts).toMatch(/^\.kit-step(--done)?$/);
    return new Array(parts === '.kit-step' ? this.steps : this.done).fill(null);
  }
}
let box = new Box();
let page = new EventTarget();
let observers: (() => void)[] = [];

function ask(body: string, asking: number): void {
  Object.assign(box, { asking, steps: 1, done: 0 });
  box.remark.height = 0;
  box.hint.height = 0;
  holdQuestionBox(box as unknown as HTMLElement, body);
}
const touch = (type = 'pointerdown'): boolean => box.dispatchEvent(new Event(type));
/** The page has changed: the observer speaks. */
const changed = (): void => {
  for (const tell of observers) tell();
};
function turnTo(height: number, margin: number): void {
  WINDOW = height;
  MARGIN = margin;
  vi.stubGlobal('innerHeight', WINDOW);
}
const told = (): boolean => page.dispatchEvent(new Event('resize'));

/** `max(0px, 50dvh - 50% - 18px)` as the browser works it out: `100%` is the box's height now. */
function inPixels(sum: string): number {
  const plain = sum
    .replace(/([\d.]+)px/g, '$1')
    .replace(/([\d.]+)dvh/g, (_, n) => String((Number(n) * WINDOW) / 100))
    .replace(/([\d.]+)%/g, (_, n) => String((Number(n) * box.height) / 100))
    .replace(/\b(max|min)\(/g, 'Math.$1(');
  expect(plain).toMatch(/^(Math\.(max|min)|[\d.\s+\-*(),])+$/);
  return Number(new Function(`return ${plain}`)());
}
/** Where the box stands: the layout centres it, `translate` moves it from there. */
function topEdge(): number {
  const [, down = '0'] = /^0 (.+)$/.exec(box.style.translate) ?? [];
  return (WINDOW - box.height) / 2 + inPixels(down);
}
const roomBelow = (): number => WINDOW - MARGIN - box.height - topEdge();

beforeEach(() => {
  box = new Box();
  page = new EventTarget();
  observers = [];
  turnTo(800, 18);
  vi.stubGlobal('innerWidth', 1194);
  vi.stubGlobal('getComputedStyle', () => box.layout());
  vi.stubGlobal('addEventListener', page.addEventListener.bind(page));
  vi.stubGlobal(
    'MutationObserver',
    class {
      constructor(private readonly tell: () => void) {}
      observe() {
        observers.push(this.tell);
      }
      disconnect() {
        observers = observers.filter((one) => one !== this.tell);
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
    ask(PRACTICE, 300);
    expect(topEdge()).toBe(250);
    box.asking = 500;
    expect(topEdge()).toBe(150);
  });

  it('keeps its top edge from the first touch on and rises only by what does not fit', () => {
    for (const type of ['pointerdown', 'click', 'keydown']) {
      ask(PRACTICE, 400);
      touch(type);
      box.remark.height = 58;
      expect(topEdge(), type).toBe(200);
      box.hint.height = 162;
      expect([topEdge(), roomBelow()], type).toEqual([162, 0]);
    }
  });

  it('keeps an edge between two pixels', () => {
    ask(PRACTICE, 528.21875);
    const before = topEdge();
    expect(before).toBe(135.890625);
    touch();
    box.remark.height = 33;
    expect(topEdge()).toBe(before);
  });

  it('starts higher where the remark of a wrong answer would not fit below', () => {
    ask(PRACTICE, 700);
    expect([topEdge(), roomBelow()]).toEqual([22, 60]);
    touch();
    box.remark.height = 58;
    expect(topEdge()).toBe(22);
    box.hint.height = 100;
    expect(topEdge()).toBe(MARGIN);
  });

  it('leaves more room in a question of the tables: its stones open at once', () => {
    ask(TABLES, 528);
    expect([topEdge(), roomBelow()]).toEqual([64, 190]);
    vi.stubGlobal('innerWidth', 390);
    ask(TABLES, 491);
    expect([topEdge(), roomBelow()]).toEqual([66, 225]);
  });

  it('gives each step the place it would have had from the start', () => {
    for (const news of [() => touch('click'), changed]) {
      ask(PRACTICE, 400);
      touch();
      box.remark.height = 33;
      changed();
      expect(topEdge()).toBe(200);
      // "Right!" stays on show while the next step opens.
      Object.assign(box, { steps: 2, done: 1, asking: 500 });
      news();
      expect(topEdge()).toBe(150);
      box.remark.height = 58;
      changed();
      expect(topEdge()).toBe(150);
      Object.assign(box, { done: 2, asking: 440 });
      news();
      expect(topEdge()).toBe(180);
    }
  });

  it('stays while the page changes in the middle of a step', () => {
    ask(PRACTICE, 400);
    touch();
    for (const [steps, asking, top] of [
      [1, 400, 200],
      [2, 480, 160],
      [3, 500, 150],
    ]) {
      Object.assign(box, { steps, asking });
      changed();
      box.asking += 20;
      touch('click');
      changed();
      expect(topEdge(), `step ${steps}`).toBe(top);
    }
  });

  it('stays when a question without steps is over: its answers are still on show', () => {
    for (const body of [PRACTICE, TABLES]) {
      ask(body, 400);
      box.steps = 0;
      const before = topEdge();
      touch();
      box.remark.height = 33;
      box.asking = 440;
      touch('click');
      changed();
      expect(topEdge()).toBe(before);
    }
  });

  it('leaves everything on show as it was once it has measured the question', () => {
    ask(PRACTICE, 400);
    touch();
    box.remark.height = 33;
    box.hint.height = 80;
    box.list.scrollTop = 25;
    told();
    expect([box.remark.style.display, box.hint.style.display]).toEqual(['', '']);
    expect([box.height, box.list.scrollTop]).toEqual([513, 25]);
  });

  it('never leaves the margin of the tallest box', () => {
    for (const body of [PRACTICE, TABLES])
      for (let asked = 200; asked <= tallest(); asked += 7)
        for (let opened = 0; opened <= 300; opened += 11) {
          ask(body, asked);
          const before = topEdge();
          touch();
          expect(topEdge()).toBe(before);
          box.remark.height = opened;
          expect(topEdge()).toBeGreaterThanOrEqual(MARGIN);
          expect(roomBelow()).toBeGreaterThanOrEqual(0);
          const needed = Math.max(0, before + box.height - (WINDOW - MARGIN));
          expect(before - topEdge()).toBe(needed);
        }
  });

  it('finds the place of its question again after a turn, and the old one after a turn back', () => {
    ask(PRACTICE, 400);
    touch();
    box.remark.height = 58;
    box.hint.height = 60;
    expect(topEdge()).toBe(200);
    turnTo(1100, 18);
    told();
    expect(topEdge()).toBe(350);
    turnTo(800, 18);
    told();
    expect(topEdge()).toBe(200);
  });

  it('is inside a lower window at once, before the page has heard of the turn', () => {
    ask(PRACTICE, 700);
    touch();
    box.remark.height = 58;
    turnTo(390, 6);
    expect([box.height, topEdge()]).toEqual([378, 6]);
  });

  it('is centred again before the first touch when the device turns', () => {
    ask(PRACTICE, 400);
    turnTo(500, 6);
    told();
    expect(topEdge()).toBe(34);
    box.asking = 300;
    expect(topEdge()).toBe(100);
  });

  it('is let go for another dialog', () => {
    ask(PRACTICE, 400);
    touch();
    expect(box.style.translate).not.toBe('');
    ask('<p class="dialog-copy">Chào bạn!</p>', 300);
    expect(box.style.translate).toBe('');
    expect(observers).toEqual([]);
    touch();
    touch('click');
    told();
    expect(box.style.translate).toBe('');
  });

  it('is held in a practice test too, and let go when the dialog closes', () => {
    ask(EXAM, 400);
    touch();
    box.remark.height = 58;
    expect(topEdge()).toBe(200);
    letQuestionBoxGo();
    expect([box.style.translate, observers]).toEqual(['', []]);
  });
});
