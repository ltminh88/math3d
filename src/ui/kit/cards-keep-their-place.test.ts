// The bank of an ordering board: a card that goes up into a slot leaves its room behind, so the
// cards still lying there stay under the finger, and it comes back to where it lay.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BoardElement, lyingIn } from './board-dom-for-tests';
import { cardBank } from './cards-keep-their-place';
import type { SmallElement } from './small-dom-for-tests';

afterEach(() => vi.unstubAllGlobals());

const html = (el: SmallElement) => el as unknown as HTMLElement;
const LINE = 22;

/** A board in a panel that scrolls when what is in it gets higher than the panel, in a page that
 * would scroll as well. */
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
  /** A slot is as high as its card, and that as its lines: ten letters fit into one, twenty once
   * the device is turned. */
  const cardsHigh = () => {
    const lines = slots.children.map(({ textContent: { length } }) => length / 10 / (1 + turns));
    return 34 + LINE * Math.ceil(Math.max(...lines));
  };
  const rowHeight = () =>
    Math.max(cardsHigh(), Number.parseFloat(String(slots.style.minHeight)) || 0);
  const styleOf = (el: SmallElement) => ({
    overflowY: el === panel || el === page ? 'auto' : 'visible',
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
  // Around everything that scrolls, something may stick out as it likes.
  const window = new BoardElement('html');
  window.append(page);
  Object.defineProperty(window, 'clientHeight', { value: 400 });
  Object.defineProperty(window, 'scrollHeight', { value: 900 });
  /** What is in the panel is so much higher than the panel, courtesies aside. */
  let tooHigh = -1000;
  /** The box that is too low: one that scrolls, or one that lets the board stick out. */
  let tooLow = panel;
  const rooms = () => bank.children.filter((el) => el.tagName !== 'button');
  const courtesies = () => rowHeight() - cardsHigh() + 10 * rooms().length;
  for (const box of [panel, step]) {
    Object.defineProperty(box, 'clientHeight', { value: 400 });
    Object.defineProperty(box, 'scrollHeight', {
      get: () => (box === tooLow ? Math.max(400, 400 + tooHigh + courtesies()) : 400),
    });
  }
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
    open: (px: number, where: 'in the panel' | 'beside it' = 'in the panel') => {
      tooHigh = px;
      const around = where === 'beside it' ? page : panel;
      for (const [seen, tell] of [...watching]) if (seen.contains(around)) tell();
    },
    tooHighBy: (px: number, box: 'panel' | 'step' = 'panel') => {
      tooHigh = px;
      tooLow = box === 'step' ? step : panel;
    },
    press: () => {
      step.pressed = true;
    },
    lying: () => lyingIn(bank),
    rooms,
    row: () => slots.style.minHeight ?? '',
    inSlots: () => slots.children.map((slot) => slot.textContent).join('|'),
  };
}

describe('the bank of an ordering board', () => {
  it('keeps the room of a card that goes up, as wide and as high as the card', () => {
    const b = board(['A', 'B', 'C']);
    b.up(1);
    expect(b.lying()).toBe('A · C');
    const [room] = b.rooms();
    expect(room?.style).toMatchObject({ width: '101.5px', height: '56px', flex: 'none' });
    expect(room?.getAttribute('aria-hidden')).toBe('true');
  });

  it('keeps every room until the last card has gone up', () => {
    const b = board(['A', 'B', 'C']);
    for (const i of [2, 0, 1]) b.up(i);
    expect(b.lying()).toBe('· · ·');
  });

  it('puts a card back where it lay, whatever has gone up since', () => {
    const b = board(['A', 'B', 'C', 'D']);
    b.up(1);
    b.up(0);
    b.up(3);
    b.back(1);
    expect(b.lying()).toBe('· B C ·');
    b.back(3);
    b.back(0);
    expect(b.lying()).toBe('A B C D');
  });

  it('leaves no second room when a hint moves a card from one slot to another', () => {
    const b = board(['A', 'B', 'C']);
    b.up(0);
    b.up(0, 2);
    expect(b.lying()).toBe('· B C');
    b.back(0);
    expect(b.lying()).toBe('A B C');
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
  const NAMES = ['A', 'a name on two lines', 'B', 'a much longer name that takes four lines'];

  it('is as high from the first frame on as with every card in it', () => {
    const b = board(NAMES);
    b.drawn();
    expect(b.row()).toBe(`${34 + 4 * LINE}px`);
    expect(b.inSlots()).toBe('|||');
    expect(b.lying()).toBe(NAMES.join(' '));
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
    expect(b.lying()).toBe(`· ${NAMES.slice(1).join(' ')}`);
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
    expect([b.row(), b.lying()]).toEqual(['', '· a name on two lines C']);
    b.open(-5);
    expect(b.lying()).toBe('a name on two lines C');
  });

  it('to two pixels already, but not to one: that is rounding', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.up(0);
    b.open(-10 + 1);
    expect(b.lying()).toBe('· B C');
    b.open(-10 + 2);
    expect(b.lying()).toBe('B C');
  });

  it('to a hint that opens beside the panel and leaves it less height', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.up(0);
    b.open(5, 'beside it');
    expect(b.lying()).toBe('B C');
  });

  it('to a box that does not scroll, before the board sticks out over what follows it', () => {
    const { drawn, up, tooHighBy, rooms, row } = board(['a', 'b', 'c']);
    drawn();
    up(0);
    tooHighBy(-5, 'step');
    up(1);
    expect([rooms().length, row()]).toEqual([0, '']);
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
    expect([b.row(), b.lying()]).toEqual([`${34 + LINE}px`, '· B C']);
    b.open(-10 + 4);
    expect(b.lying()).toBe('B C');
  });

  it('from the start in a panel that scrolls anyway', () => {
    const b = board(['A', 'B', 'C']);
    b.tooHighBy(20);
    b.drawn();
    expect(b.row()).toBe('');
    b.up(0);
    expect(b.lying()).toBe('B C');
  });

  it('when the device is turned: the cards lie anew then, and the row is measured again', () => {
    const b = board(['A', 'a name on two lines', 'C']);
    b.drawn();
    b.up(1);
    b.up(0);
    expect(b.row()).toBe(`${34 + 2 * LINE}px`);
    b.turn();
    expect(b.lying()).toBe('C');
    expect(b.row()).toBe(`${34 + LINE}px`);
    b.back(0);
    expect(b.lying()).toBe('C A');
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
