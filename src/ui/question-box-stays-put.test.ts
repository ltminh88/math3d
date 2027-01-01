// The box of a question stands where it asked while remarks and hints open in it: the code says how
// much has opened, the sheet works out the place. Here the sheet is read and worked out as well.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Question } from '../quiz/question-types';
import { skillItemHtml } from './daily-skill-item-html';
import { holdQuestionBox, letQuestionBoxGo } from './question-box-stays-put';
import { quizBodyHtml } from './quiz-dialog-templates';

const SRC = join(import.meta.dirname, '..');
const withoutRemarks = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '');
const sheet = withoutRemarks(readFileSync(join(SRC, 'ui/question-box-place.css'), 'utf8'));
/** What the sheet writes for `name`: in general, for the tables, for them on a narrow screen. */
const written = (name: string): string[] =>
  [...sheet.matchAll(new RegExp(`(?<![-\\w])${name}:([^;]+);`, 'g'))].map(([, value]) =>
    (value ?? '').trim(),
  );

const PRACTICE = skillItemHtml(0, 15, null);
const EXAM = skillItemHtml(0, 10, null, '1', { exam: true });
const TABLES = quizBodyHtml(
  { a: 7, b: 2, answer: 14, options: [], factKey: 'mul:7x2' } as unknown as Question,
  { bridgeMode: true, bridge: 0, segments: 6 },
);

let screen = { width: 1194, height: 800, edge: 18 };
const tallest = (): number => screen.height - 2 * screen.edge;

class Part {
  readonly style = { display: '' };
  constructor(public height = 0) {}
}

/** The dialog as the code sees it: a question, and what has opened below it. */
class Box extends EventTarget {
  asksTables = false;
  /** The question by itself; the remark and the hint come on top of it. */
  asking = 0;
  steps = 1;
  done = 0;
  readonly remark = new Part();
  readonly hint = new Part();
  readonly list = { scrollTop: 0 };
  private opened = '';
  readonly style = {
    getPropertyValue: () => this.opened,
    setProperty: (name: string, value: string) => {
      expect(name).toBe('--opened');
      this.opened = value;
    },
    removeProperty: () => {
      this.opened = '';
    },
  };
  shown(): Part[] {
    return [this.remark, this.hint].filter(({ style }) => style.display !== 'none');
  }
  get height(): number {
    const opened = this.shown().reduce((sum, part) => sum + part.height, 0);
    return Math.min(this.asking + opened, tallest());
  }
  /** A list has less to scroll while parts of it are hidden: a layout pulls it back. */
  layout(): { height: string } {
    this.list.scrollTop = Math.min(this.list.scrollTop, this.shown().length === 2 ? 40 : 0);
    return { height: `${this.height}px` };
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
  Object.assign(box, { asking, steps: 1, done: 0, asksTables: body === TABLES });
  box.remark.height = 0;
  box.hint.height = 0;
  holdQuestionBox(box as unknown as HTMLElement, body);
}
const touch = (type = 'pointerdown'): boolean => box.dispatchEvent(new Event(type));
/** The page has changed: the observer speaks. */
const changed = (): void => {
  for (const tell of observers) tell();
};
function open(part: Part, height: number): void {
  part.height = height;
  changed();
}
const told = (): boolean => page.dispatchEvent(new Event('resize'));

/** Where the box stands: the layout centres it, `translate` moves it from there. */
function topEdge(): number {
  const [practice = '', tables = '', narrow = ''] = written('--opens');
  const opens = !box.asksTables ? practice : screen.width < 600 ? narrow : tables;
  const [, down = ''] = /^0\s+([\s\S]+)$/.exec(written('translate')[0] ?? '') ?? [];
  const sum = down
    .replaceAll('var(--wanted)', written('--wanted')[0] ?? '')
    .replaceAll('var(--room)', written('--room')[0] ?? '')
    .replaceAll('var(--opened)', box.style.getPropertyValue() || (written('--opened')[0] ?? ''))
    .replaceAll('var(--opens)', opens)
    .replaceAll('var(--edge)', `${screen.edge}px`)
    .replace(/([\d.]+)px/g, '$1')
    .replace(/([\d.]+)dvh/g, (_, n) => String((Number(n) * screen.height) / 100))
    .replace(/([\d.]+)%/g, (_, n) => String((Number(n) * box.height) / 100))
    .replace(/\b(max|min|clamp)\(/g, '$1(');
  expect(sum).toMatch(/^((max|min|clamp)\(|[\d.\s+\-*/(),])+$/);
  const clamp = (low: number, wanted: number, high: number) =>
    Math.max(low, Math.min(wanted, high));
  const work = new Function('max', 'min', 'clamp', `return ${sum}`);
  return (screen.height - box.height) / 2 + work(Math.max, Math.min, clamp);
}
const roomBelow = (): number => screen.height - screen.edge - box.height - topEdge();

beforeEach(() => {
  box = new Box();
  page = new EventTarget();
  observers = [];
  screen = { width: 1194, height: 800, edge: 18 };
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
    changed();
    expect(topEdge()).toBe(150);
  });

  it('keeps its top edge from the first touch on and rises only by what does not fit', () => {
    for (const type of ['pointerdown', 'click', 'keydown']) {
      ask(PRACTICE, 400);
      touch(type);
      open(box.remark, 58);
      expect(topEdge(), type).toBe(200);
      open(box.hint, 162);
      expect([topEdge(), roomBelow()], type).toEqual([162, 0]);
    }
  });

  it('has its place as soon as the tap has been dealt with', () => {
    ask(PRACTICE, 400);
    touch();
    box.remark.height = 58;
    touch('click');
    expect(topEdge()).toBe(200);
  });

  it('keeps an edge between two pixels', () => {
    ask(PRACTICE, 528.21875);
    const before = topEdge();
    expect(before).toBe(135.890625);
    touch();
    open(box.remark, 33);
    expect(topEdge()).toBe(before);
  });

  it('starts higher where the remark of a wrong answer would not fit below', () => {
    ask(PRACTICE, 700);
    expect([topEdge(), roomBelow()]).toEqual([22, 60]);
    touch();
    open(box.remark, 58);
    expect(topEdge()).toBe(22);
    open(box.hint, 100);
    expect(topEdge()).toBe(18);
  });

  it('leaves more room in a question of the tables: its stones open at once', () => {
    ask(TABLES, 528);
    expect([topEdge(), roomBelow()]).toEqual([64, 190]);
    screen.width = 390;
    ask(TABLES, 491);
    expect([topEdge(), roomBelow()]).toEqual([66, 225]);
  });

  it('gives each step the place it would have had from the start', () => {
    for (const news of [() => touch('click'), changed]) {
      ask(PRACTICE, 400);
      touch();
      open(box.remark, 33);
      expect(topEdge()).toBe(200);
      // "Right!" stays on show while the next step opens.
      Object.assign(box, { steps: 2, done: 1, asking: 500 });
      news();
      expect(topEdge()).toBe(150);
      open(box.remark, 58);
      expect(topEdge()).toBe(150);
      Object.assign(box, { done: 2, asking: 440 });
      news();
      expect(topEdge()).toBe(180);
    }
  });

  it('stays while the question itself changes in the middle of a step', () => {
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
      changed();
      expect(topEdge(), `step ${steps}`).toBe(top);
      box.asking -= 50;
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
      open(box.remark, 33);
      box.asking = 440;
      changed();
      expect(topEdge()).toBe(before);
    }
  });

  it('does not jump at the first touch when something was said before it', () => {
    ask(PRACTICE, 400);
    open(box.remark, 34);
    expect(topEdge()).toBe(183);
    touch();
    touch('click');
    expect(topEdge()).toBe(183);
  });

  it('leaves everything on show as it was once it has measured the question', () => {
    ask(PRACTICE, 400);
    touch();
    open(box.remark, 33);
    open(box.hint, 80);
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
          open(box.remark, opened);
          expect(topEdge()).toBeGreaterThanOrEqual(18);
          expect(roomBelow()).toBeGreaterThanOrEqual(0);
          const needed = Math.max(0, before + box.height - (screen.height - 18));
          expect(before - topEdge()).toBe(needed);
        }
  });

  it('finds the place of its question again after a turn, and the old one after a turn back', () => {
    ask(PRACTICE, 400);
    touch();
    open(box.remark, 58);
    open(box.hint, 60);
    expect(topEdge()).toBe(200);
    // Turned, the same question is lower, and the remark needs a line less.
    screen = { width: 800, height: 1194, edge: 18 };
    box.asking = 350;
    box.remark.height = 34;
    told();
    expect(topEdge()).toBe(422);
    screen = { width: 1194, height: 800, edge: 18 };
    box.asking = 400;
    box.remark.height = 58;
    told();
    expect(topEdge()).toBe(200);
  });

  it('has its place in another window at once, before the page has heard of it', () => {
    for (const touched of [false, true]) {
      screen = { width: 412, height: 839, edge: 18 };
      ask(PRACTICE, 400);
      if (touched) touch();
      screen = { width: 740, height: 360, edge: 6 };
      box.asking = 300;
      const before = topEdge();
      expect(before).toBe(6);
      told();
      expect(topEdge()).toBe(before);
    }
  });

  it('never sticks out of a lower window, whatever has opened', () => {
    ask(PRACTICE, 700);
    touch();
    open(box.remark, 58);
    screen = { width: 844, height: 390, edge: 6 };
    expect([box.height, topEdge()]).toEqual([378, 6]);
  });

  it('is let go for another dialog', () => {
    ask(PRACTICE, 400);
    touch();
    open(box.remark, 58);
    expect(box.style.getPropertyValue()).toBe('58px');
    ask('<p class="dialog-copy">Chào bạn!</p>', 300);
    expect(observers).toEqual([]);
    touch();
    touch('click');
    told();
    expect(box.style.getPropertyValue()).toBe('');
  });

  it('is held in a practice test too, and let go when the dialog closes', () => {
    ask(EXAM, 400);
    touch();
    open(box.remark, 58);
    expect(topEdge()).toBe(200);
    letQuestionBoxGo();
    expect([box.style.getPropertyValue(), observers]).toEqual(['', []]);
  });
});

/** Every rule of a sheet with the lines of its own: a rule may hold others. */
function rulesOf(css: string): { selectors: string; own: string }[] {
  const rules: { selectors: string; own: string }[] = [];
  const open: { selectors: string; own: string }[] = [];
  let text = '';
  for (const sign of css) {
    const around = open.at(-1);
    if (sign === '{') {
      const start = text.lastIndexOf(';') + 1;
      if (around) around.own += text.slice(0, start);
      const selectors = text.slice(start).replaceAll('&', around?.selectors ?? '&');
      open.push({ selectors, own: '' });
      text = '';
    } else if (sign === '}') {
      if (around) rules.push({ ...around, own: around.own + text });
      open.pop();
      text = '';
    } else text += sign;
  }
  return rules;
}

it('one rule alone limits the height of the dialog, by the margin every other sheet may set', () => {
  const limits: string[] = [];
  for (const file of readdirSync(SRC, { recursive: true, encoding: 'utf8' })) {
    if (!file.endsWith('.css')) continue;
    for (const { selectors, own } of rulesOf(
      withoutRemarks(readFileSync(join(SRC, file), 'utf8')),
    )) {
      let bare = selectors;
      while (/\([^()]*\)/.test(bare)) bare = bare.replace(/\([^()]*\)/g, '');
      const onDialog = bare
        .split(',')
        .some((one) => /(^|[\s>+~])#?dialog(?![-\w])\S*$/.test(one.trim()));
      if (onDialog && /(?<![-\w])(max-)?height:/.test(own)) limits.push(`${file}: ${own.trim()}`);
    }
  }
  expect(limits).toHaveLength(1);
  expect(limits[0]).toContain('max-height: calc(100dvh - 2 * var(--edge));');
});
