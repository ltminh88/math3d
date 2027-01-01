// The text beside the card of a reading stage: printed once, left alone while its four questions
// come and go, and the sentences that tell an answer are ready to be marked by the second hint.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { openSmallPage, SmallElement } from '../../ui/kit/small-dom-for-tests';
import { readingItem } from '../../viet3/reading-question';
import type { ReadingText } from '../../viet3/reading-text';
import { createTextPane } from './text-pane';

const question = (ask: string, told: readonly [number, number]) => ({
  ask,
  right: 'đúng',
  wrong: ['sai', 'nhầm'] as const,
  told,
});
const story = (title: string): ReadingText => ({
  title,
  paragraphs: [['Câu một.', 'Câu hai.'], ['Câu ba.'], ['Câu bốn.', 'Câu năm.']],
  plain: [question('Ai?', [1, 2]), question('Ở đâu?', [2, 3]), question('Gì?', [4, 5])],
  deep: [question('Vì sao?', [3, 5]), question('Trước?', [1, 2]), question('Học gì?', [4, 5])],
});
const [RAIN, BEANS] = [story('Mưa'), story('Hạt đậu')];
const ask = (text: ReadingText, which = 0) =>
  readingItem(mulberry32(1), 1, 1, text, [...text.plain, ...text.deep][which] as never);

/** Every watcher of the page, so that a test can tell them what has changed. */
const watchers: { target?: unknown; options?: MutationObserverInit; tell: () => void }[] = [];

let body: SmallElement;
let hintArea: SmallElement;
let reduced: boolean;
let life: AbortController;

/** The box of a part in the window; the test moves it. */
class PlacedElement extends SmallElement {
  top = 0;
  bottom = 0;
  scrollTop = 0;
  scrollHeight = 0;
  clientHeight = 0;
  readonly moved: unknown[] = [];
  scrollBy(by: unknown) {
    this.moved.push(by);
  }
  override getBoundingClientRect() {
    const { top, bottom } = this;
    return { left: 0, right: 0, width: 0, top, bottom, height: bottom - top };
  }
}

beforeEach(() => {
  const page = openSmallPage();
  page.createElement = (tag: string) => new PlacedElement(tag);
  vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '20' }));
  watchers.length = 0;
  for (const kind of ['MutationObserver', 'ResizeObserver'])
    vi.stubGlobal(
      kind,
      class {
        readonly own: (typeof watchers)[number];
        constructor(tell: () => void) {
          this.own = { tell };
        }
        observe(target: unknown, options?: MutationObserverInit) {
          watchers.push(Object.assign(this.own, { target, options }));
        }
        disconnect() {
          watchers.splice(watchers.indexOf(this.own), 1);
        }
      },
    );
  reduced = false;
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  body = page.body;
  hintArea = new SmallElement('div');
  life = new AbortController();
});
afterEach(() => vi.unstubAllGlobals());

function mount() {
  const text = createTextPane(hintArea as unknown as HTMLElement, life.signal);
  body.append(text.element as unknown as SmallElement);
  return text;
}
const pane = () => body.querySelector('.viet3-text') as PlacedElement;
const marked = () =>
  pane()
    .querySelectorAll('[data-told]')
    .map((one) => one.textContent);

describe('the text beside the card', () => {
  it('is printed as in a book: its title, then a paragraph for each of its own', () => {
    mount().show(ask(RAIN));
    const [title, ...paragraphs] = pane().children;
    expect(title?.textContent).toBe('Mưa');
    expect(paragraphs.map((one) => one.tagName)).toEqual(['p', 'p', 'p']);
    expect(paragraphs.map((one) => one.textContent)).toEqual([
      'Câu một. Câu hai.',
      'Câu ba.',
      'Câu bốn. Câu năm.',
    ]);
  });

  it('is Vietnamese whatever the language of the page, and a keyboard can scroll it', () => {
    mount().show(ask(RAIN));
    expect(pane().getAttribute('lang')).toBe('vi');
    expect(pane().getAttribute('tabindex')).toBe('0');
    expect(pane().getAttribute('aria-label')).toBe('Bài đọc');
  });

  it('marks the sentences that tell the answer of the question in hand', () => {
    const text = mount();
    text.show(ask(RAIN, 1));
    expect(marked()).toEqual(['Câu hai.', 'Câu ba.']);
    text.show(ask(RAIN, 3));
    expect(marked()).toEqual(['Câu ba.', 'Câu bốn.', 'Câu năm.']);
  });

  it('leaves the text alone while its questions change, and starts a new one at its top', () => {
    const text = mount();
    text.show(ask(RAIN));
    const printed = pane().children;
    pane().scrollTop = 120;
    text.show(ask(RAIN, 2));
    expect(pane().children.every((part, i) => part === printed[i])).toBe(true);
    expect(pane().scrollTop).toBe(120);
    text.show(ask(BEANS));
    expect(pane().children[0]?.textContent).toBe('Hạt đậu');
    expect(pane().scrollTop).toBe(0);
  });

  it('brings the marked sentences into sight when the hint marks them, and only if they are not', () => {
    const text = mount();
    text.show(ask(RAIN, 2));
    const told = pane().querySelectorAll('[data-told]') as PlacedElement[];
    const hint = watchers.find(({ target }) => target === hintArea);
    expect(hint?.options).toEqual({ attributes: true, attributeFilter: ['data-rung'] });
    let bottom = 400;
    const lie = (top: number) => {
      Object.assign(pane(), { top: 100, bottom });
      told.forEach((one, i) => {
        Object.assign(one, { top: top + 30 * i, bottom: top + 30 * i + 30 });
      });
    };
    const moves = (rung: string, top: number) => {
      lie(top);
      pane().moved.length = 0;
      hintArea.setAttribute('data-rung', rung);
      hint?.tell();
      return pane().moved;
    };
    expect(moves('1', 500), 'the first hint marks nothing').toEqual([]);
    expect(moves('2', 200), 'in sight').toEqual([]);
    expect(moves('2', 500), 'below').toEqual([{ top: 388, behavior: 'smooth' }]);
    expect(moves('3', 40), 'above').toEqual([{ top: -72, behavior: 'smooth' }]);
    bottom = 166;
    expect(moves('2', 500), 'hardly more room than they take').toEqual([
      { top: 397, behavior: 'smooth' },
    ]);
    bottom = 150;
    expect(moves('2', 500), 'less: the first of them at the top').toEqual([
      { top: 400, behavior: 'smooth' },
    ]);
    bottom = 400;
    reduced = true;
    expect(moves('2', 500), 'at once for a child who wants no movement').toEqual([
      { top: 388, behavior: 'auto' },
    ]);
  });

  it('goes away with the level', () => {
    mount().show(ask(RAIN));
    expect(watchers).toHaveLength(2);
    life.abort();
    expect(watchers).toHaveLength(0);
  });
});
