// The bank of an ordering board: a card that goes up into a slot leaves its room behind, so the
// cards still lying there stay under the finger, and it comes back to where it lay.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cardBank } from './cards-keep-their-place';
import { SmallElement } from './small-dom-for-tests';

/** The small page's element, with the moves that a card, its copy and its room make. */
class BoardElement extends SmallElement {
  private swap(put: SmallElement[], around: 0 | 1): void {
    const home = this.parentElement as SmallElement;
    for (const one of put) one.remove();
    home.childNodes.splice(home.childNodes.indexOf(this), around, ...put);
    for (const one of put) one.parentElement = home;
    if (around) this.parentElement = null;
  }
  before(...put: SmallElement[]): void {
    this.swap(put, 0);
  }
  replaceWith(...put: SmallElement[]): void {
    this.swap(put, 1);
  }
  cloneNode(): BoardElement {
    const copy = new BoardElement(this.tagName);
    copy.textContent = this.textContent;
    return copy;
  }
}

afterEach(() => vi.unstubAllGlobals());

const html = (el: SmallElement) => el as unknown as HTMLElement;
const LINE = 22;

/** A board in a panel that scrolls when what is in it gets higher than the panel. */
function board(names: readonly string[], slotCount = names.length) {
  const nextFrame: (() => void)[] = [];
  const onResize = new Set<() => void>();
  const watching = new Map<SmallElement, () => void>();
  vi.stubGlobal(
    'MutationObserver',
    class {
      private seen: SmallElement | null = null;
      constructor(private readonly tell: () => void) {}
      observe(el: SmallElement): void {
        this.seen = el;
        watching.set(el, this.tell);
      }
      disconnect(): void {
        if (this.seen) watching.delete(this.seen);
      }
    },
  );
  const page = new BoardElement('body');
  const panel = new BoardElement('div');
  const step = new BoardElement('div');
  const slots = new BoardElement('div');
  const bank = new BoardElement('div');
  let turns = 0;
  /** A slot is as high as its card, and that as its lines: ten letters fit into one. */
  const rowHeight = () =>
    34 + LINE * Math.max(...slots.children.map((slot) => Math.ceil(slot.textContent.length / 10)));
  const styleOf = (el: SmallElement) => ({
    overflowY: el === panel ? 'auto' : 'visible',
    width: `${100 + names.indexOf(el.textContent) + turns}.5px`,
    height: el === slots ? `${rowHeight()}px` : '56px',
  });
  const doc = {
    createElement: (tag: string) => new BoardElement(tag),
    defaultView: {
      getComputedStyle: styleOf,
      requestAnimationFrame: (then: () => void) => void nextFrame.push(then),
      addEventListener: (_: 'resize', then: () => void, { signal }: { signal: AbortSignal }) => {
        onResize.add(then);
        signal.addEventListener('abort', () => onResize.delete(then));
      },
    },
  } as unknown as Document;
  step.append(slots, bank);
  panel.append(step);
  page.append(panel);
  /** What is in the panel is so much higher than the panel, courtesies aside. */
  let tooHigh = -1000;
  const courtesies = () => {
    const row = Math.max(rowHeight(), Number.parseFloat(String(slots.style.minHeight ?? '0')) || 0);
    return row - rowHeight() + 10 * bank.children.filter((el) => el.tagName !== 'button').length;
  };
  let pressed = false;
  panel.querySelector = (selector) => (selector === ':active' && pressed ? step : null);
  Object.defineProperty(panel, 'clientHeight', { value: 400 });
  Object.defineProperty(panel, 'scrollHeight', {
    get: () => Math.max(400, 400 + tooHigh + courtesies()),
  });
  const cards = names.map((name) => {
    const card = new BoardElement('button');
    card.textContent = name;
    bank.append(card);
    return card;
  });
  for (let i = 0; i < slotCount; i++) slots.append(new BoardElement('div'));
  const kept = cardBank(html(bank), html(slots), doc);
  return {
    drawn: () => nextFrame.splice(0).forEach((then) => void then()),
    up: (i: number, slot = slots.children.findIndex((one) => one.children.length === 0)) =>
      kept.lend(html(cards[i] as SmallElement), html(slots.children[slot] as SmallElement)),
    back: (i: number) => kept.takeBack(html(cards[i] as SmallElement)),
    close: () => kept.closeUp(),
    turn: () => {
      turns += 1;
      for (const then of [...onResize]) then();
    },
    leave: () => step.remove(),
    listeners: () => onResize.size + watching.size,
    /** A hint or a remark opens: the panel is `px` too high now, and the page has changed. */
    open: (px: number) => {
      tooHigh = px;
      for (const tell of [...watching.values()]) tell();
    },
    tooHighBy: (px: number) => {
      tooHigh = px;
    },
    press: () => {
      pressed = true;
    },
    /** What lies in the bank from left to right: a card's name, or "·" for a room. */
    lying: () =>
      bank.children.map((el) => (el.tagName === 'button' ? el.textContent : '·')).join(''),
    rooms: () => bank.children.filter((el) => el.tagName !== 'button'),
    row: () => slots.style.minHeight ?? '',
    inSlots: () => slots.children.map((slot) => slot.textContent).join('|'),
  };
}

describe('the bank of an ordering board', () => {
  it('keeps the room of a card that goes up, as wide and as high as the card', () => {
    const b = board(['A', 'B', 'C']);
    b.up(1);
    expect(b.lying()).toBe('A·C');
    const [room] = b.rooms();
    expect(room?.style).toMatchObject({ width: '101.5px', height: '56px', flex: 'none' });
    expect(room?.getAttribute('aria-hidden')).toBe('true');
  });

  it('keeps every room until the last card has gone up', () => {
    const b = board(['A', 'B', 'C']);
    for (const i of [2, 0, 1]) b.up(i);
    expect(b.lying()).toBe('···');
  });

  it('puts a card back where it lay, whatever has gone up since', () => {
    const b = board(['A', 'B', 'C', 'D']);
    b.up(1);
    b.up(0);
    b.up(3);
    b.back(1);
    expect(b.lying()).toBe('·BC·');
    b.back(3);
    b.back(0);
    expect(b.lying()).toBe('ABCD');
  });

  it('leaves no second room when a hint moves a card from one slot to another', () => {
    const b = board(['A', 'B', 'C']);
    b.up(0);
    b.up(0, 2);
    expect(b.lying()).toBe('·BC');
    b.back(0);
    expect(b.lying()).toBe('ABC');
  });

  it('closes up once there is nothing left to choose', () => {
    const b = board(['A', 'B', 'C']);
    b.up(0);
    b.up(1);
    b.close();
    expect(b.lying()).toBe('C');
  });
});

describe('the row of slots above it', () => {
  const NAMES = ['A', 'a name on two lines', 'B', 'a much longer name that takes three'];

  it('is as high from the first frame on as with every card in it', () => {
    const b = board(NAMES);
    b.drawn();
    expect(b.row()).toBe(`${34 + 4 * LINE}px`);
    expect(b.inSlots()).toBe('|||');
    expect(b.lying()).toBe(NAMES.join(''));
  });

  it('counts on the longest cards where some of them stay in the bank', () => {
    const b = board(NAMES, 2);
    b.drawn();
    expect(b.row()).toBe(`${34 + 4 * LINE}px`);
  });

  it('is left alone by a card that went up before the first frame', () => {
    const b = board(NAMES);
    b.up(0);
    b.drawn();
    expect(b.lying()).toBe(`·${NAMES.slice(1).join('')}`);
    expect(b.inSlots()).toBe('A|||');
    expect(b.row()).toBe(`${34 + 4 * LINE}px`);
  });

  it('is not measured for a board that has gone again', () => {
    const b = board(NAMES);
    b.leave();
    b.drawn();
    expect([b.row(), b.listeners()]).toEqual(['', 0]);
  });
});

describe('both give way', () => {
  it('to a panel that is too low for them: the row first, the rooms only when they have to', () => {
    const b = board(['A', 'a name on two lines', 'C']);
    b.drawn();
    b.up(0);
    b.open(-15);
    expect([b.row(), b.lying()]).toEqual(['', '·a name on two linesC']);
    b.open(-5);
    expect(b.lying()).toBe('a name on two linesC');
  });

  it('at once when a card goes up', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.up(0);
    b.tooHighBy(-15);
    b.up(1);
    expect(b.lying()).toBe('C');
  });

  it('but not to the button that is pressed, two pixels lower for a moment', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.up(0);
    b.press();
    b.open(-10 + 3);
    expect([b.row(), b.lying()]).toEqual([`${34 + LINE}px`, '·BC']);
    b.open(-10 + 4);
    expect(b.lying()).toBe('BC');
  });

  it('from the start in a panel that scrolls anyway', () => {
    const b = board(['A', 'B', 'C']);
    b.tooHighBy(20);
    b.drawn();
    expect(b.row()).toBe('');
    b.up(0);
    expect(b.lying()).toBe('BC');
  });

  it('when the device is turned: the cards lie anew then, and the row is measured again', () => {
    const b = board(['A', 'a name on two lines', 'C']);
    b.drawn();
    b.up(1);
    b.up(0);
    b.turn();
    expect(b.lying()).toBe('C');
    expect(b.row()).toBe(`${34 + 2 * LINE}px`);
    b.back(0);
    expect(b.lying()).toBe('CA');
    b.up(2);
    expect(b.rooms()[0]?.style.width).toBe('103.5px');
  });

  it('but nobody watches a board that has gone', () => {
    for (const news of ['turn', 'open'] as const) {
      const b = board(['A', 'B']);
      b.drawn();
      expect(b.listeners()).toBe(2);
      b.leave();
      b[news](0);
      expect(b.listeners(), news).toBe(0);
    }
  });
});
