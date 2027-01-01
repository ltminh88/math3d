// The two rows of a board with cards to put in order: the slots above, the bank below. A card that
// goes up leaves its room behind and finds a slot row that is high enough already: the cards still
// lying in the bank neither slide together, nor stretch, nor sink under the finger that comes down
// for the next one, and a card that comes back lies where it lay before. All this is a courtesy:
// where there is no place for it, in a low window or as a hint opens, it gives way
// (rooms-give-way.ts).
import { questionBoxAsksAnew } from '../question-box-stays-put';
import {
  boxesAround,
  giveWay,
  type Room,
  roomThatStands,
  type Stand,
  standOf,
} from './rooms-give-way';

export interface CardBank {
  /** The card goes up into `slot`; its room in the bank stays as it is. */
  lend(card: HTMLElement, slot: HTMLElement): void;
  /** The card comes back into its own room, or into another or to the end when that is gone. */
  takeBack(card: HTMLElement): void;
  /** Nothing is left to choose: the rooms go. */
  closeUp(): void;
}

const textLength = (card: Element): number => card.textContent?.length ?? 0;

/** How high the row is with a card in every slot; the longest ones stand in for those to come. */
function heightWhenFull(slots: HTMLElement, bank: HTMLElement, view: Window): string {
  const cards = [...bank.querySelectorAll('button')];
  cards.sort((a, b) => textLength(b) - textLength(a));
  const empty = [...slots.children].filter((slot) => slot.children.length === 0);
  const copies = cards.slice(0, empty.length).map((card) => card.cloneNode(true) as HTMLElement);
  slots.style.minHeight = '';
  for (const [i, copy] of copies.entries()) empty[i]?.appendChild(copy);
  const { height } = view.getComputedStyle(slots);
  for (const copy of copies) copy.remove();
  return height;
}

/** The size a card is laid out with: one that is pressed or popping up is drawn elsewhere. A page
 * tells six digits of a width and cuts what it is given down to the units it lays out in, which are
 * finer the more dots a screen has: a hair more than it tells comes out as the width of the card.
 * Anything else breaks a full row, for a room is then too narrow for its card or too wide itself. */
function sizeOf(card: HTMLElement, view: Window): { width: string; height: string } {
  const { width, height } = view.getComputedStyle(card);
  return { width: `${Number.parseFloat(width) + 0.001}px`, height };
}

export function cardBank(bank: HTMLElement, slots: HTMLElement, doc: Document): CardBank {
  const view = doc.defaultView;
  /** The rooms of the cards that are up. */
  const rooms = new Map<HTMLElement, Room>();
  let rowHeight = '';
  let stood: Stand | null = null;

  const closeUp = () => {
    for (const { element } of rooms.values()) element.remove();
    rooms.clear();
  };

  const look = () => {
    if (!view) return;
    if (giveWay({ slots, bank, rooms: [...rooms.values()], rowHeight, stood }, view)) closeUp();
  };

  const roomLike = (card: HTMLElement, element: HTMLElement, page: Window): Room => {
    const { width, height } = sizeOf(card, page);
    Object.assign(element.style, { flex: 'none', width, height });
    return { element, height };
  };

  const leaveRoom = (card: HTMLElement, page: Window) => {
    const element = doc.createElement('span');
    element.className = 'card-room';
    element.setAttribute('aria-hidden', 'true');
    rooms.set(card, roomLike(card, element, page));
    card.before(element);
  };

  /** The card that is up gets `room`, as large as the one it had. */
  const leaveTo = (card: HTMLElement, room: Room, had: Room) => {
    room.element.style.width = had.element.style.width;
    rooms.set(card, { element: room.element, height: had.height });
  };

  /** In another window the cards lie anew, those that are up as well: a copy of each comes back
   * into its room to show how large that is now. */
  const layAnew = (page: Window) => {
    const copies = [...rooms].map(([card, { element }]) => {
      const copy = card.cloneNode(true) as HTMLElement;
      element.replaceWith(copy);
      return { card, element, copy };
    });
    for (const { card, element, copy } of copies) rooms.set(card, roomLike(copy, element, page));
    for (const { element, copy } of copies) copy.replaceWith(element);
    rowHeight = heightWhenFull(slots, bank, page);
    slots.style.minHeight = rowHeight;
  };

  /** All is measured anew: where the board stands now is where the child finds it. */
  const settle = () => {
    stood = null;
    look();
    if (rooms.size > 0) stood = standOf({ slots, bank });
  };

  /** Hints and remarks open around the board, and the device is turned, until the board goes. */
  const watch = (page: Window) => {
    const gone = new AbortController();
    const { signal } = gone;
    const whileItStands = (then: () => void) => () => (bank.isConnected ? then() : gone.abort());
    const turned = () => {
      layAnew(page);
      questionBoxAsksAnew();
      settle();
    };
    page.addEventListener('resize', whileItStands(turned), { signal });
    const outermost = boxesAround(bank, page).at(-1);
    if (!outermost || typeof MutationObserver === 'undefined') return;
    // What a tap opens counts at once: a page that then scrolls it into sight asks where it is. By
    // then all that watches the page has had its turn, but not after a `click()` of a script.
    outermost.addEventListener('click', whileItStands(look), { signal });
    const opened = new MutationObserver(whileItStands(look));
    // No `style`: that is what giving way changes itself, and it would look at the page for ever.
    opened.observe(outermost, {
      attributeFilter: ['class', 'hidden'],
      characterData: true,
      childList: true,
      subtree: true,
    });
    signal.addEventListener('abort', () => opened.disconnect());
  };

  let awake = false;
  /** In the page a board can be measured. That is right after the script that makes it and puts it
   * there: by the first frame its slots would rise before the eyes of the child. */
  const wake = () => {
    if (!view || awake || !bank.isConnected) return;
    awake = true;
    rowHeight = heightWhenFull(slots, bank, view);
    settle();
    watch(view);
  };
  queueMicrotask(wake);
  view?.requestAnimationFrame(wake);
  // The child finds the board where it stands at its tap on a card. A hint that moves one is halfway
  // through with its work then, and nobody has seen the board like that.
  const inHand = () => {
    wake();
    stood = standOf({ slots, bank });
  };
  if (view) bank.addEventListener('click', inHand, { capture: true });

  return {
    lend(card, slot) {
      wake();
      if (view && card.parentElement === bank) leaveRoom(card, view);
      slot.appendChild(card);
      look();
    },
    takeBack(card) {
      const own = rooms.get(card);
      if (own) {
        const room = roomThatStands(own, { bank, rooms: [...rooms.values()] });
        for (const [other, its] of rooms) if (its === room) leaveTo(other, own, room);
        rooms.delete(card);
        room.element.replaceWith(card);
      } else bank.appendChild(card);
      look();
    },
    closeUp,
  };
}
