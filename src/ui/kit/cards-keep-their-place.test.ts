// The bank of an ordering board: a card that goes up into a slot leaves its room behind, so the
// cards still lying there stay under the finger, and it comes back to where it lay.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BoardElement, lyingIn, ROW } from './board-dom-for-tests';
import { cardBank } from './cards-keep-their-place';
import { whenPutRight } from './put-right';
import type { SmallElement } from './small-dom-for-tests';

/** What the box of a question around the board finds when the device has been turned. */
const box = vi.hoisted(() => ({ asksAnew: () => {} }));
vi.mock('../question-box-stays-put', () => ({ questionBoxAsksAnew: () => box.asksAnew() }));

afterEach(() => {
  vi.unstubAllGlobals();
  Object.assign(box, { asksAnew: () => {} });
});

const html = (el: SmallElement) => el as unknown as HTMLElement;
const LINE = 22;
type Watch = {
  attributes?: boolean;
  attributeFilter?: string[];
  characterData?: boolean;
  childList?: boolean;
};
const hearsOf = (name: string, { attributes, attributeFilter }: Watch) =>
  attributeFilter?.includes(name) ?? attributes === true;
/** A hint is shown by taking a mark off its area, a remark is words in a line that was empty. */
const HEARS = {
  'a hint': (to: Watch) => hearsOf('hidden', to),
  'a remark': ({ childList }: Watch) => childList === true,
  'another look of the card': (to: Watch) => hearsOf('class', to),
  'longer words in a line': ({ characterData }: Watch) => characterData === true,
};

/** A page tells six digits of a length, also of one that it has been given and lays out in full. */
const told = (length: string): string =>
  length.replace(/^[\d.]+(?=px$)/, (px) => `${Number(Number(px).toPrecision(6))}`);

/** Where something stands that the board may lie on. */
const PLACES = {
  'in the panel': { left: 0, high: 44, home: 'panel' },
  'in a dissolved box of the panel': { left: 0, high: 44, home: 'dissolved' },
  'beside the board': { left: 200, high: 44, home: 'panel' },
  'floating over the card': { left: 0, high: 44, home: 'panel' },
  'an empty line': { left: 0, high: 0, home: 'panel' },
  'among the cards of the board': { left: 0, high: 44, home: 'order' },
  'beyond the panel': { left: 0, high: 44, home: 'page' },
} as const;

/** A board in a panel that scrolls when what is in it gets higher than the panel, in a page that
 * would scroll as well. */
function board(names: readonly string[], slotCount = names.length, dots = 1) {
  /** So many units are a px to the page that lays out the board: the more dots, the more. */
  const units = 64 * dots;
  const nextFrame: (() => void)[] = [];
  const onResize = new Set<() => void>();
  const watching = new Map<SmallElement, { tell: () => void; to: Watch }>();
  /** Sizes the board has changed itself and that whoever watches the page would hear of. */
  let heardOfItself = 0;
  /** Whether it has changed one since whoever holds the question was last asked to put it right. */
  let untold = false;
  vi.stubGlobal(
    'MutationObserver',
    class {
      private seen: SmallElement | null = null;
      constructor(private readonly tell: () => void) {}
      observe(el: SmallElement, to: Watch): void {
        this.seen = el;
        watching.set(el, { tell: this.tell, to });
      }
      disconnect(): void {
        if (this.seen) watching.delete(this.seen);
      }
    },
  );
  const hearsStyle = ({ attributes, attributeFilter }: Watch) =>
    attributeFilter ? attributeFilter.includes('style') : attributes === true;
  /** The sizes an element has been given, in full. */
  const given = new Map<SmallElement, Record<string, string>>();
  const counted = (made: BoardElement) => {
    given.set(made, made.style as Record<string, string>);
    return Object.defineProperty(made, 'style', {
      value: new Proxy(made.style, {
        get: (style, name) => {
          const value = Reflect.get(style, name);
          return typeof value === 'string' ? told(value) : value;
        },
        set: (style, name, value) => {
          if ([...watching.values()].some(({ to }) => hearsStyle(to))) heardOfItself += 1;
          if (name !== 'display') untold = true;
          return Reflect.set(style, name, value);
        },
      }),
    });
  };
  const page = new BoardElement('body');
  const panel = new BoardElement('div');
  /** A box of no size between the two: the panel lays out what is in it as its own parts. */
  const card = new BoardElement('div');
  const step = new BoardElement('div');
  const order = new BoardElement('div');
  const slots = counted(new BoardElement('div'));
  const bank = new BoardElement('div');
  let turns = 0;
  /** As wide as the page has laid out the card, in its units. */
  const widthOf = (name: string) => (100 + names.indexOf(name) + turns) * units + 29;
  const highs = new Map<string, number>();
  const highOf = (name: string) => highs.get(name) ?? ROW;
  /** A slot is as high as its card, and that as its lines: ten letters fit into one, twenty once
   * the device is turned. */
  const highWith = (texts: readonly string[]) =>
    34 + LINE * Math.ceil(Math.max(...texts.map(({ length }) => length / 10 / (1 + turns))));
  /** The cards in the slots may need more height than anybody has counted on. */
  let uncounted = 0;
  const cardsHigh = () => highWith(slots.children.map((slot) => slot.textContent)) + uncounted;
  const rowHeight = () =>
    Math.max(cardsHigh(), Number.parseFloat(String(slots.style.minHeight)) || 0);
  const floating = new Set<SmallElement>();
  const dissolved = new Set<SmallElement>([card]);
  const styleOf = (el: SmallElement) => ({
    display: dissolved.has(el) ? 'contents' : 'block',
    position: floating.has(el) ? 'absolute' : 'static',
    overflowY: el === panel || el === page ? 'auto' : 'visible',
    width: told(`${widthOf(el.textContent) / units}px`),
    height: told(`${el === slots ? rowHeight() : highOf(el.textContent)}px`),
  });
  const doc = {
    createElement: (tag: string) => counted(new BoardElement(tag)),
    defaultView: {
      getComputedStyle: styleOf,
      requestAnimationFrame: (then: () => void) => void nextFrame.push(then),
      addEventListener: (_: 'resize', then: () => void, { signal }: { signal: AbortSignal }) => {
        onResize.add(then);
        signal.addEventListener('abort', () => onResize.delete(then));
      },
    },
  } as unknown as Document;
  order.append(slots, bank);
  step.append(order);
  card.append(step);
  panel.append(card);
  page.append(panel);
  // Around everything that scrolls, something may stick out as it likes.
  const window = new BoardElement('html');
  window.append(page);
  /** Somebody holds the question in its place, whatever has pushed it. */
  let held = false;
  /** So many px the panel is too low for only until they have done so. */
  let tooHighTillThen = 0;
  whenPutRight(html(window), () => {
    untold = false;
    if (held) pushed = tooHighTillThen = 0;
  });
  Object.defineProperty(window, 'clientHeight', { value: 400 });
  Object.defineProperty(window, 'scrollHeight', { value: 900 });
  /** What is in the panel is so much higher than the panel, courtesies aside. */
  let tooHigh = -1000;
  /** Or the panel has place for a board of this height, whatever makes it that high. */
  let place: number | null = null;
  /** The box that is too low: one that scrolls, or one that lets the board stick out. */
  let tooLow = panel;
  /** A box that centres its content lets half of what is missing stick out above, unseen. */
  let shown = 1;
  const isCard = (el: SmallElement) => el.tagName === 'button';
  const rooms = () => bank.children.filter((el) => !isCard(el));
  /** Two side by side, and a row is as high as what is highest in it. */
  const rowsHigh = (lying: readonly SmallElement[]): number =>
    lying.length === 0
      ? 0
      : Math.max(
          ...lying
            .slice(0, 2)
            .map((el) =>
              isCard(el) ? highOf(el.textContent) : Number.parseFloat(String(el.style.height)),
            ),
        ) + rowsHigh(lying.slice(2));
  const bankHigh = () => rowsHigh(bank.children.filter((el) => el.style.display !== 'none'));
  /** On a phone held sideways the button stands beside the bank, and is as high. */
  let buttonBeside = false;
  const roomsHigh = () => bankHigh() - rowsHigh(bank.children.filter(isCard));
  const courtesies = () => rowHeight() - cardsHigh() + (buttonBeside ? 0 : roomsHigh());
  const tooMuch = () =>
    place === null ? tooHigh + courtesies() : rowHeight() + bankHigh() - place;
  for (const box of [panel, step]) {
    Object.defineProperty(box, 'clientHeight', { value: 400 });
    Object.defineProperty(box, 'scrollHeight', {
      get: () => 400 + (box === tooLow ? Math.max(tooHighTillThen, shown * tooMuch()) : 0),
    });
  }
  /** What opens in the box takes so much from the picture above the board, which goes up by all
   * that the board does not give itself. */
  let pushed = 0;
  const givesItself = () =>
    Math.max(cardsHigh(), highWith(names)) +
    ROW * Math.ceil(bank.children.length / 2) -
    (rowHeight() + bankHigh());
  const top = () => 100 - panel.scrollTop - Math.max(0, pushed - givesItself());
  const bottom = () => top() + rowHeight() + bankHigh();
  /** Something that takes up a place on the screen. */
  const standing = (part: BoardElement, at: () => { top: number; left: number; high: number }) =>
    Object.assign(part, {
      getBoundingClientRect: () => {
        const { top: begins, left, high } = at();
        return { left, right: left + 200, top: begins, bottom: begins + high, height: high };
      },
    });
  standing(slots, () => ({ top: top(), left: 0, high: rowHeight() }));
  standing(bank, () => ({ top: top() + rowHeight(), left: 0, high: bankHigh() }));
  for (const box of [order, step])
    standing(box, () => ({ top: top(), left: 0, high: bottom() - top() }));
  // The panel is as high as what is in it.
  standing(panel, () => ({ top: 50, left: 0, high: bottom() - 50 }));
  const cards = names.map((name) => {
    const card = new BoardElement('button');
    card.textContent = name;
    bank.append(card);
    return card;
  });
  for (let i = 0; i < slotCount; i++) slots.append(new BoardElement('div'));
  const kept = cardBank(html(bank), html(slots), doc);
  const opens = (what: keyof typeof HEARS, around: SmallElement) => {
    for (const [seen, { tell, to }] of [...watching])
      if (seen.contains(around) && HEARS[what](to)) tell();
  };
  return {
    drawn: () => nextFrame.splice(0).forEach((then) => void then()),
    /** The child taps a card, and it goes up. */
    up: (i: number, slot = slots.children.findIndex((one) => one.children.length === 0)) => {
      const card = cards[i] as BoardElement;
      card.onclick = () => kept.lend(html(card), html(slots.children[slot] as SmallElement));
      card.click();
    },
    /** A hint puts the card there. */
    hintPuts: (i: number, slot: number) =>
      kept.lend(html(cards[i] as SmallElement), html(slots.children[slot] as SmallElement)),
    back: (i: number) => kept.takeBack(html(cards[i] as SmallElement)),
    close: () => kept.closeUp(),
    turn: () => {
      turns += 1;
      for (const then of [...onResize]) then();
    },
    leave: () => step.remove(),
    comeBack: () => card.append(step),
    listeners: () => onResize.size + watching.size + page.listening,
    /** A hint opens: the panel is `px` too high now, and the page has changed. */
    open: (
      px: number,
      where: 'in the panel' | 'beside it' = 'in the panel',
      what: keyof typeof HEARS = 'a hint',
    ) => {
      tooHigh = px;
      opens(what, where === 'beside it' ? page : panel);
    },
    /** The card of this name is `px` high. */
    cardHigh: (name: string, px: number) => {
      highs.set(name, px);
    },
    widthOf,
    /** A remark opens where the picture above the board can still get smaller. */
    push: (px: number) => {
      pushed = px;
      opens('a remark', panel);
    },
    /** A script changes the remark and goes on: nobody has heard of that yet. */
    pushUnheard: (px: number) => {
      pushed = px;
    },
    hold: () => {
      held = true;
    },
    tooHighUntilPutRight: (px: number) => {
      tooHighTillThen = px;
    },
    /** In a card of fixed rows something begins `px` below the top of the board, whatever the board
     * does: a button in the panel or wherever `where` says. */
    somethingAt: (px: number, where: keyof typeof PLACES = 'in the panel') => {
      const { left, high, home } = PLACES[where];
      const part = new BoardElement('button');
      standing(part, () => ({ top: 100 + px - panel.scrollTop, left, high }));
      if (where === 'floating over the card') floating.add(part);
      const homes = { panel, page, order, dissolved: new BoardElement('div') };
      dissolved.add(homes.dissolved);
      if (home === 'dissolved') panel.append(homes.dissolved);
      homes[home].append(part);
    },
    /** What follows the board moves with it, `air` px under its lower edge. */
    wordsRightUnderIt: (air: number) => {
      const words = new BoardElement('p');
      standing(words, () => ({ top: bottom() + air, left: 0, high: 20 }));
      panel.append(words);
    },
    /** From its top to the lower edge of the bank. */
    high: () => bottom() - top(),
    /** A tap on the hint button in the panel; what opens with it makes the panel `px` too high. */
    tapForAHint: (px: number) => {
      const button = new BoardElement('button');
      button.onclick = () => {
        tooHigh = px;
      };
      panel.append(button);
      button.click();
    },
    slotsGrow: (px: number) => {
      uncounted = px;
      opens('a remark', panel);
    },
    /** From now on there is place for so many rows of the bank under the row of slots. */
    placeFor: (rows: number) => {
      place = rowHeight() + rows * ROW;
      opens('a hint', panel);
    },
    scroll: (px: number) => {
      panel.scrollTop = px;
    },
    tooHighBy: (px: number, box: 'panel' | 'step' = 'panel') => {
      tooHigh = px;
      tooLow = box === 'step' ? step : panel;
    },
    press: () => {
      step.pressed = true;
    },
    putButtonBeside: () => {
      buttonBeside = true;
    },
    centre: () => {
      shown = 1 / 2;
    },
    heardOfItself: () => heardOfItself,
    untold: () => untold,
    lying: () => lyingIn(bank),
    rooms,
    heights: () => rooms().map(({ style }) => Number.parseFloat(String(style.height))),
    /** As wide as the page lays out the rooms: it cuts what it is given down to whole units. */
    widths: () =>
      rooms().map((room) => Math.floor(Number.parseFloat(given.get(room)?.width ?? '') * units)),
    row: () => slots.style.minHeight ?? '',
    rowHigh: rowHeight,
    /** How far the cards in the slots have gone up. */
    risen: () => 100 - panel.scrollTop - top(),
    inSlots: () => slots.children.map((slot) => slot.textContent).join('|'),
  };
}

describe('the bank of an ordering board', () => {
  it('keeps the room of a card that goes up, as wide and as high as the card', () => {
    const b = board(['A', 'B', 'C']);
    b.up(1);
    expect(b.lying()).toBe('A · C');
    const [room] = b.rooms();
    expect(room?.style).toMatchObject({ height: '56px', flex: 'none' });
    expect(b.widths()).toEqual([b.widthOf('B')]);
    expect(room?.getAttribute('aria-hidden')).toBe('true');
  });

  it('to a hair on every screen: a room too wide or too narrow breaks a full row', () => {
    for (const dots of [1, 1.25, 1.5, 2, 2.625, 3, 3.5]) {
      const b = board(['A', 'B', 'C'], 3, dots);
      for (const i of [0, 1, 2]) b.up(i);
      expect(b.widths(), `${dots} dots a px`).toEqual(['A', 'B', 'C'].map(b.widthOf));
    }
  });

  it('keeps every room until the last card has gone up', () => {
    const b = board(['A', 'B', 'C']);
    for (const i of [2, 0, 1]) b.up(i);
    expect(b.lying()).toBe('· · ·');
  });

  it('puts a card back where it lay, whatever has gone up since', () => {
    const b = board(['A', 'B', 'C', 'D']);
    b.drawn();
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
    b.hintPuts(0, 2);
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

  it('puts a card that comes back after that at the end', () => {
    const b = board(['A', 'B', 'C']);
    for (const i of [0, 1]) b.up(i);
    b.close();
    b.back(0);
    expect([b.lying(), b.inSlots()]).toEqual(['C A', '|B|']);
  });
});

describe('the row of slots above it', () => {
  const NAMES = ['A', 'a name on two lines', 'B', 'a much longer name that takes four lines'];

  it('is as high as with every card in it before the page is drawn for the first time', async () => {
    const b = board(NAMES);
    expect(b.row()).toBe('');
    await Promise.resolve();
    expect(b.row()).toBe(`${34 + 4 * LINE}px`);
    expect(b.inSlots()).toBe('|||');
    expect(b.lying()).toBe(NAMES.join(' '));
  });

  it('or by the first frame, on a board that comes into the page later', async () => {
    const b = board(NAMES);
    b.leave();
    await Promise.resolve();
    b.comeBack();
    b.drawn();
    expect(b.row()).toBe(`${34 + 4 * LINE}px`);
  });

  it('or by the first tap, which takes hold of the board at once, or a hint', () => {
    const b = board(['A', 'B', 'a name on two lines'], 2);
    b.up(0);
    b.up(1);
    expect(b.row()).toBe('78px');
    b.push(30);
    expect([b.risen(), b.heights()]).toEqual([0, [ROW - 30, ROW - 30]]);
    const late = board(['A']);
    late.up(0);
    late.push(30);
    expect([late.risen(), late.heights()]).toEqual([0, [ROW - 30]]);
    const hinted = board(['A', 'a name on two lines']);
    hinted.hintPuts(0, 0);
    expect(hinted.row()).toBe('78px');
  });

  it('is measured once: the first frame finds it as the first taps have left it', async () => {
    const b = board(['A', 'B', 'C']);
    await Promise.resolve();
    const listeners = b.listeners();
    for (const i of [0, 1, 2]) b.up(i);
    b.open(-2 * ROW + 20);
    b.drawn();
    expect(b.heights()).toEqual([ROW, ROW, ROW - 20]);
    expect(b.listeners()).toBe(listeners);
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
  it('to a panel that is too low for them, by what is missing; cards close up only as the last', () => {
    const b = board(['A', 'a name on two lines', 'C']);
    b.drawn();
    b.up(0);
    b.open(-ROW - 5);
    expect([b.rowHigh(), b.lying()]).toEqual([34 + 2 * LINE - 17, '· a name on two lines C']);
    b.open(-ROW + 5);
    expect([b.rowHigh(), b.lying()]).toEqual([34 + LINE, 'a name on two lines C']);
  });

  it('to two pixels already, but not to one: that is rounding', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.up(0);
    b.open(-ROW + 1);
    expect(b.lying()).toBe('· B C');
    b.open(-ROW + 2);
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
    const b = board(['a', 'a name on two lines', 'c']);
    b.drawn();
    b.tooHighBy(-5, 'step');
    b.up(0);
    // With the cards closed up, 5 px are left for the slots.
    expect([b.rooms().length, b.rowHigh()]).toEqual([0, 34 + LINE + 5]);
  });

  it('to words that open under the board in a card of fixed rows, where nothing scrolls, with air between', () => {
    // 56 px of slots and two rows of the bank, or what is left of them.
    for (const [px, heights] of [
      [56 + 2 * ROW, [ROW, ROW, ROW]],
      [56 + 2 * ROW - 10, [ROW, ROW, ROW - 18]],
      [56 + ROW - 10, [ROW - 18, ROW - 18, 0]],
    ] as const) {
      const b = board(['A', 'B', 'C']);
      b.drawn();
      for (const i of [0, 1, 2]) b.up(i);
      b.somethingAt(px);
      b.open(-1000);
      expect(b.heights()).toEqual(heights);
    }
  });

  it('to a button that stands there from the start, by what the row above keeps free', () => {
    // The buttons of the workshop stand in such a box on a phone held sideways.
    for (const where of ['in the panel', 'in a dissolved box of the panel'] as const) {
      const b = board(['A', 'a much longer name that takes four lines', 'C']);
      b.somethingAt(56 + 2 * ROW + 30, where);
      b.drawn();
      expect(b.high(), where).toBe(56 + 2 * ROW + 30 - 8);
      expect(b.lying()).toBe('A a much longer name that takes four lines C');
    }
  });

  it('to such a button altogether, when cards lie beside the rooms', () => {
    const b = board(['A', 'B', 'C']);
    b.somethingAt(56 + ROW + 5);
    b.drawn();
    b.up(0);
    expect(b.lying()).toBe('B C');
  });

  it('but not to what the board does not lie on, however near that is', () => {
    const near = [
      ['beside the board', 40],
      ['floating over the card', 40],
      ['an empty line', 40],
      ['among the cards of the board', 70],
      ['beyond the panel', 40],
      // Above the board, like the question.
      ['in the panel', -60],
    ] as const;
    for (const [where, px] of near) {
      const b = board(['A', 'B', 'C']);
      b.somethingAt(px, where);
      b.drawn();
      for (const i of [0, 1, 2]) b.up(i);
      expect(b.heights(), where).toEqual([ROW, ROW, ROW]);
    }
  });

  it('nor to words that follow the board closely and move with it', () => {
    for (const air of [0, 2]) {
      const b = board(['A', 'B', 'C']);
      b.wordsRightUnderIt(air);
      b.drawn();
      for (const i of [0, 1, 2]) b.up(i);
      expect(b.heights()).toEqual([ROW, ROW, ROW]);
    }
  });

  it('within the very tap that opens a hint, however early the taps come', () => {
    const b = board(['A', 'B', 'C']);
    for (const i of [0, 1, 2]) b.up(i);
    b.tapForAHint(-2 * ROW + 20);
    expect(b.heights()).toEqual([ROW, ROW, ROW - 20]);
  });

  it('at once when a card goes up', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.tooHighBy(-15);
    b.up(0);
    expect(b.lying()).toBe('B C');
  });

  it('but not to the button that is pressed, two pixels lower for a moment', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.up(0);
    b.press();
    b.open(-ROW + 3);
    expect(b.lying()).toBe('· B C');
    b.open(-ROW + 4);
    expect(b.lying()).toBe('B C');
  });

  it('from the start in a panel that scrolls anyway', () => {
    const b = board(['A', 'a name on two lines', 'C']);
    b.tooHighBy(20);
    b.drawn();
    expect(b.rowHigh()).toBe(34);
    b.up(0);
    expect(b.lying()).toBe('a name on two lines C');
  });

  it('the lowest rooms first, by no more than is missing, where no card lies beside them', () => {
    for (const [names, lacks, heights] of [
      [['A', 'B'], 14, [42, 42]],
      [['A', 'B', 'C'], 20, [ROW, ROW, 36]],
      [['A', 'B', 'C'], ROW + 20, [36, 36, 0]],
    ] as const) {
      const b = board(names);
      b.drawn();
      for (const i of names.keys()) b.up(i);
      b.open(-ROW * Math.ceil(names.length / 2) + lacks);
      expect(b.heights()).toEqual(heights);
    }
  });

  it('by all that is missing in a box that centres the board and shows only half of it', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.centre();
    for (const i of [0, 1, 2]) b.up(i);
    b.open(-2 * ROW + 36);
    const [first, second, third] = b.heights();
    expect([first, second]).toEqual([ROW, ROW]);
    // 36 px, give or take what is rounding.
    expect(Math.abs((third ?? 0) - (ROW - 36))).toBeLessThanOrEqual(2);
  });

  it('by no more either while the button below them is still pressed', () => {
    const b = board(['A', 'B']);
    b.drawn();
    for (const i of [0, 1]) b.up(i);
    b.press();
    b.open(-ROW + 16);
    expect(b.heights()).toEqual([42, 42]);
  });

  it('in the row above, when a card has come back to the lowest one', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    for (const i of [0, 1, 2]) b.up(i);
    b.back(2);
    b.open(-ROW + 20);
    expect([b.lying(), b.heights()]).toEqual(['· · C', [36, 36]]);
  });

  it('down to nothing when all their height is not enough', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    for (const i of [0, 1, 2]) b.up(i);
    b.open(40);
    expect(b.heights()).toEqual([0, 0, 0]);
  });

  it('but never for nothing: beside a button as high as they are, they cost no height', () => {
    for (const up of [[0], [0, 1, 2]]) {
      const b = board(['A', 'B', 'C']);
      b.drawn();
      b.putButtonBeside();
      for (const i of up) b.up(i);
      b.open(40);
      expect(b.heights()).toEqual(up.map(() => ROW));
      expect(b.rooms().map(({ style }) => style.display ?? '')).toEqual(up.map(() => ''));
    }
  });

  it('but not while a card lies beside them: its row is as high without them', () => {
    const b = board(['A', 'B']);
    b.drawn();
    for (const i of [0, 1]) b.up(i);
    b.back(0);
    b.open(20);
    expect(b.lying()).toBe('A ·');
  });

  it('only for as long as it takes: a short hint after a long one gives it all back', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    for (const i of [0, 1, 2]) b.up(i);
    b.open(-2 * ROW + 30);
    b.open(-2 * ROW + 10);
    expect(b.heights()).toEqual([ROW, ROW, ROW - 10]);
    b.open(-2 * ROW);
    expect(b.heights()).toEqual([ROW, ROW, ROW]);
  });

  it('and nobody hears of sizes they change, or two boards would look at each other for ever', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    for (const i of [0, 1, 2]) b.up(i);
    b.open(40);
    expect(b.heardOfItself()).toBe(0);
  });

  it('and whoever holds the question is asked to put it right, for nobody hears of them', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    expect(b.untold()).toBe(false);
    for (const i of [0, 1, 2]) b.up(i);
    for (const px of [-2 * ROW + 20, 40, -2 * ROW]) {
      b.open(px);
      expect(b.untold()).toBe(false);
    }
  });

  it('and a card whose room has gone comes back into one that stands, where it costs no height', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    for (const i of [2, 1]) b.up(i);
    b.open(0);
    expect([b.lying(), b.heights()]).toEqual(['A · ·', [ROW, 0]]);
    b.back(2);
    expect([b.lying(), b.heights(), b.widths()]).toEqual(['A C ·', [0], [b.widthOf('B')]]);
    b.back(1);
    expect([b.lying(), b.inSlots()]).toEqual(['A C B', '||']);
  });

  it('but into its own as long as that stands, whatever part of a px the card is high', () => {
    const b = board(['A', 'B', 'C']);
    b.cardHigh('B', 64.78125);
    b.drawn();
    for (const i of [0, 1, 2]) b.up(i);
    b.back(1);
    expect(b.lying()).toBe('· B ·');
  });

  it('beside a card, if there is such a room: a row without cards can give way later', () => {
    const b = board(['A', 'B', 'C', 'D', 'E']);
    b.drawn();
    for (const i of [0, 1, 3, 4]) b.up(i);
    b.open(-ROW);
    expect([b.lying(), b.heights()]).toEqual(['· · C · ·', [ROW, ROW, ROW, 0]]);
    b.back(4);
    expect(b.lying()).toBe('· · C E ·');
    b.open(-ROW + 20);
    expect(b.heights()).toEqual([36, 36, 0]);
  });

  it('so that two that come back share a row, and the other one stays as low as it is', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    for (const i of [0, 1, 2]) b.up(i);
    b.placeFor(1);
    expect(b.heights()).toEqual([ROW, ROW, 0]);
    b.back(2);
    expect([b.lying(), b.heights()]).toEqual(['C · ·', [ROW, 0]]);
    b.back(1);
    expect([b.lying(), b.heights()]).toEqual(['C B ·', [0]]);
  });

  it('but into its own, lowered as it is, when none stands any more: others give way for it', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    for (const i of [0, 1, 2]) b.up(i);
    b.placeFor(1 / 2);
    expect(b.heights()).toEqual([ROW / 2, ROW / 2, 0]);
    b.back(2);
    expect([b.lying(), b.heights()]).toEqual(['· · C', [0, 0]]);
  });

  it('and never into the one of a card that lies in the bank again', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.up(1);
    b.back(1);
    b.up(2);
    b.placeFor(1);
    b.back(2);
    expect([b.lying(), b.inSlots()]).toEqual(['A B C', '||']);
  });

  it('at whatever news there is: each may make the box too low', () => {
    for (const what of Object.keys(HEARS) as (keyof typeof HEARS)[]) {
      const b = board(['A', 'B', 'C']);
      b.drawn();
      for (const i of [0, 1, 2]) b.up(i);
      b.open(-2 * ROW + 20, 'in the panel', what);
      expect(b.heights(), what).toEqual([ROW, ROW, ROW - 20]);
    }
  });

  it('but nobody watches a board that has gone', () => {
    for (const news of ['turn', 'open'] as const) {
      const b = board(['A', 'B']);
      b.drawn();
      expect(b.listeners()).toBe(3);
      b.leave();
      if (news === 'turn') b.turn();
      else b.open(0);
      expect(b.listeners(), news).toBe(0);
    }
  });
});

describe('the cards in the slots stay under the finger', () => {
  const allUp = (names: readonly string[] = ['A', 'B', 'C']) => {
    const b = board(names);
    b.drawn();
    for (const i of names.keys()) b.up(i);
    return b;
  };

  it('when a remark opens and would push them up: the empty rooms below give way first', () => {
    const b = allUp();
    b.push(30);
    expect([b.risen(), b.heights()]).toEqual([0, [ROW, ROW, ROW - 30]]);
    b.push(0);
    expect([b.risen(), b.heights()]).toEqual([0, [ROW, ROW, ROW]]);
  });

  it('but the cards that still lie below do not slide together for that', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.up(0);
    b.push(30);
    expect([b.risen(), b.lying(), b.heights()]).toEqual([30, '· B C', [ROW]]);
  });

  it('where the child has found them: what had opened before its first card changes nothing', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.push(30);
    for (const i of [0, 1, 2]) b.up(i);
    expect([b.risen(), b.heights()]).toEqual([30, [ROW, ROW, ROW]]);
    b.push(45);
    expect([b.risen(), b.heights()]).toEqual([30, [ROW, ROW, ROW - 15]]);
  });

  it('nor does a push count once the next card has gone up: nothing moves at that tap', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.up(0);
    b.push(30);
    for (const i of [1, 2]) b.up(i);
    expect([b.risen(), b.heights()]).toEqual([30, [ROW, ROW, ROW]]);
    b.push(40);
    expect([b.risen(), b.heights()]).toEqual([30, [ROW, ROW, ROW - 10]]);
  });

  it('even when that card needs the height which the row of slots had given for the push', () => {
    const b = board(['A', 'a name on two lines', 'C']);
    b.drawn();
    b.up(0);
    b.push(LINE);
    expect([b.risen(), b.row(), b.heights()]).toEqual([0, '56px', [ROW]]);
    b.up(1);
    expect([b.risen(), b.row(), b.heights()]).toEqual([0, '78px', [ROW - LINE, ROW - LINE]]);
  });

  it('when a hint says something and moves a card in one go: the question is put right first', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.up(0);
    b.hold();
    b.pushUnheard(30);
    b.hintPuts(1, 1);
    expect([b.risen(), b.heights()]).toEqual([0, [ROW, ROW]]);
  });

  it('and only then its boxes are looked at: one may have been too low just for that', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    b.up(0);
    b.hold();
    b.tooHighUntilPutRight(40);
    b.hintPuts(1, 1);
    expect([b.row(), b.heights()]).toEqual(['56px', [ROW, ROW]]);
  });

  it('where a tap on a card has found them, not where a hint is halfway through with its work', () => {
    const b = board(['A', 'B', 'a name on two lines'], 2);
    b.drawn();
    for (const i of [0, 1]) b.up(i);
    // A long remark: the empty row gives way.
    b.open(-LINE - ROW + 13);
    expect([b.row(), b.heights()]).toEqual(['78px', [ROW - 13, ROW - 13]]);
    // The hint sends a card back, so the slots have to give way, and puts the other one right.
    b.back(1);
    expect(b.row()).toBe('65px');
    b.hintPuts(0, 1);
    // Only then the remark is gone.
    b.open(-1000);
    expect([b.risen(), b.row(), b.heights()]).toEqual([0, '78px', [ROW]]);
  });

  it('wherever the panel is scrolled to: that is no push', () => {
    const b = allUp();
    b.scroll(25);
    b.open(-1000);
    expect(b.heights()).toEqual([ROW, ROW, ROW]);
    b.push(10);
    expect([b.risen(), b.heights()]).toEqual([0, [ROW, ROW, ROW - 10]]);
  });

  it('and the button below them, when they take more height than anybody has counted on', () => {
    const b = allUp();
    b.slotsGrow(20);
    expect(b.heights()).toEqual([ROW, ROW, ROW - 20]);
  });
});

describe('in another window', () => {
  it('the row is measured again, and so are the rooms: the cards come back to them', () => {
    const names = ['A', 'a name on two lines', 'another name'];
    const b = board(names);
    b.drawn();
    b.up(1);
    b.up(0);
    const before = b.widths();
    expect([b.row(), before]).toEqual(['78px', names.slice(0, 2).map(b.widthOf)]);
    b.turn();
    expect([b.row(), b.widths()]).toEqual(['56px', names.slice(0, 2).map(b.widthOf)]);
    expect(b.widths()).not.toEqual(before);
    b.back(0);
    expect([b.lying(), b.inSlots()]).toEqual(['A · another name', 'a name on two lines||']);
  });

  it('the box around them is told to measure itself with all the rooms in it, before they give way', () => {
    const b = board(['A', 'B']);
    b.drawn();
    for (const i of [0, 1]) b.up(i);
    b.open(-ROW + 16);
    expect(b.heights()).toEqual([40, 40]);
    const found: unknown[] = [];
    box.asksAnew = () => found.push(b.heights(), b.widths());
    b.turn();
    expect(found).toEqual([[ROW, ROW], ['A', 'B'].map(b.widthOf)]);
    expect(b.heights()).toEqual([40, 40]);
  });

  it('they stay where they stand in that one', () => {
    const b = board(['A', 'B', 'C']);
    b.drawn();
    for (const i of [0, 1, 2]) b.up(i);
    b.push(30);
    b.turn();
    expect([b.risen(), b.heights()]).toEqual([30, [ROW, ROW, ROW]]);
    b.push(40);
    expect([b.risen(), b.heights()]).toEqual([30, [ROW, ROW, ROW - 10]]);
  });
});
