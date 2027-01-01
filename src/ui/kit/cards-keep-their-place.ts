// The two rows of a board with cards to put in order: the slots above, the bank below. A card that
// goes up leaves its room behind and finds a slot row that is high enough already: the cards still
// lying in the bank neither slide together, nor stretch, nor sink under the finger that comes down
// for the next one, and a card that comes back lies where it lay before. All this is a courtesy:
// when a box around the board gets too low for it, in a low window or as a hint opens, it goes.

export interface CardBank {
  /** The card goes up into `slot`; its room in the bank stays as it is. */
  lend(card: HTMLElement, slot: HTMLElement): void;
  /** The card comes back into its own room, or to the end when that is gone. */
  takeBack(card: HTMLElement): void;
  /** Nothing is left to choose: the rooms go. */
  closeUp(): void;
}

/** A pressed button is drawn this much lower, so the last one in a box sticks out for a moment. */
const PRESSED = 2;

/** How many px too low it is: it has to scroll, or what is in it sticks out over the next words. */
function lackOf(box: HTMLElement): number {
  const pressed = box.querySelector(':active') ? PRESSED : 0;
  const lack = box.scrollHeight - box.clientHeight - pressed;
  return lack > 1 ? lack : 0;
}

/** The boxes around `part`, the innermost first, up to the last one that can scroll. */
function boxesAround(part: HTMLElement, view: Window): HTMLElement[] {
  const boxes: HTMLElement[] = [];
  let upTo = 0;
  for (let box = part.parentElement; box; box = box.parentElement) {
    boxes.push(box);
    if (/auto|scroll/.test(view.getComputedStyle(box).overflowY)) upTo = boxes.length;
  }
  return boxes.slice(0, upTo);
}

const textLength = (card: Element): number => card.textContent?.length ?? 0;

/** How high the row is with a card in every slot; the longest ones stand in for those to come. */
function heightWhenFull(slots: HTMLElement, bank: HTMLElement, view: Window): string {
  const cards = [...bank.querySelectorAll('button')];
  cards.sort((a, b) => textLength(b) - textLength(a));
  const empty = [...slots.children].filter((slot) => slot.children.length === 0);
  const copies = cards.slice(0, empty.length).map((card) => card.cloneNode(true) as HTMLElement);
  for (const [i, copy] of copies.entries()) empty[i]?.appendChild(copy);
  const { height } = view.getComputedStyle(slots);
  for (const copy of copies) copy.remove();
  return height;
}

export function cardBank(bank: HTMLElement, slots: HTMLElement, doc: Document): CardBank {
  const view = doc.defaultView;
  const rooms = new Map<HTMLElement, HTMLElement>();

  const closeUp = () => {
    for (const room of rooms.values()) room.remove();
    rooms.clear();
  };

  const lowerRooms = (by: number) => {
    const all = [...rooms.values()];
    const rows = new Set(all.map((room) => room.offsetTop)).size;
    for (const { style } of all)
      style.height = `${Math.max(0, Number.parseFloat(style.height) - by / rows)}px`;
  };

  const giveWay = () => {
    if (!view) return;
    const lacking = () => Math.max(0, ...boxesAround(bank, view).map(lackOf));
    if (slots.style.minHeight && lacking()) slots.style.minHeight = '';
    const lack = rooms.size > 0 ? lacking() : 0;
    if (lack === 0) return;
    for (const room of rooms.values()) room.style.display = 'none';
    const least = lacking();
    for (const room of rooms.values()) room.style.display = '';
    // Beside a button that is as high they cost nothing, and without them it would slide away.
    if (lack - least < 2) return;
    // With every card up they can be as low as it takes: a button below them hardly moves then.
    if (!bank.querySelector('button')) lowerRooms(lack - least);
    if (lacking() > least) closeUp();
  };

  const makeRowHigh = () => {
    slots.style.minHeight = '';
    if (view) slots.style.minHeight = heightWhenFull(slots, bank, view);
    giveWay();
  };

  /** Hints and remarks open around the board, and the device is turned, until the board goes. */
  const watch = (page: Window) => {
    const gone = new AbortController();
    const { signal } = gone;
    const whileItStands = (then: () => void) => () => (bank.isConnected ? then() : gone.abort());
    // In another window the cards lie anew: rooms and row were measured for the last one.
    const turned = () => {
      closeUp();
      makeRowHigh();
    };
    page.addEventListener('resize', whileItStands(turned), { signal });
    const outermost = boxesAround(bank, page).at(-1);
    if (!outermost || typeof MutationObserver === 'undefined') return;
    const opened = new MutationObserver(
      whileItStands(() => {
        giveWay();
        // What it has moved itself is no news: it would look at the page for ever.
        opened.takeRecords();
      }),
    );
    const everything = { attributes: true, characterData: true, childList: true, subtree: true };
    opened.observe(outermost, everything);
    signal.addEventListener('abort', () => opened.disconnect());
  };

  // By the first frame the board has its place in the page and can be measured.
  view?.requestAnimationFrame(() => {
    if (!bank.isConnected) return;
    makeRowHigh();
    watch(view);
  });

  const leaveRoom = (card: HTMLElement, page: Window) => {
    // The size it is laid out with: a card that is pressed or popping up is drawn elsewhere.
    const { width, height } = page.getComputedStyle(card);
    const room = doc.createElement('span');
    room.className = 'card-room';
    room.setAttribute('aria-hidden', 'true');
    Object.assign(room.style, { flex: 'none', width, height });
    card.before(room);
    rooms.set(card, room);
  };

  return {
    lend(card, slot) {
      if (view && card.parentElement === bank) leaveRoom(card, view);
      slot.appendChild(card);
      giveWay();
    },
    takeBack(card) {
      const room = rooms.get(card);
      rooms.delete(card);
      if (room?.parentElement === bank) room.replaceWith(card);
      else bank.appendChild(card);
    },
    closeUp,
  };
}
