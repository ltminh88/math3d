// A board with cards to put in order keeps empty room for the sake of calmness: where its cards
// lay, and for a second row of slots. When a box around it gets too low for that, as a hint or a
// remark opens, when the board would lie on what stands under it, or when something pushes it away
// from where the child taps, the empty room gives way, no more of it than is missing: first whole
// empty rows of the bank, the lowest first, for only the button under them moves then; after them
// the room above the cards.
import { putRight } from './put-right';
import { liesOnTheNext, sticksOutOf } from './sticks-out';

/** Where a card of the bank lay, as high as the card was: in the words of the page, which the room
 * has again as long as it stands. */
export interface Room {
  readonly element: HTMLElement;
  readonly height: string;
}

/** Where a board stands, in px down its page, however far the boxes around it are scrolled. */
export interface Stand {
  readonly top: number;
  readonly bottom: number;
}

export interface RoomyBoard {
  readonly slots: HTMLElement;
  readonly bank: HTMLElement;
  readonly rooms: readonly Room[];
  /** How high the row of slots is with a card in every one of them. */
  readonly rowHeight: string;
  /** Where the child has the board in hand; null as long as it has not touched it. */
  readonly stood: Stand | null;
}

/** What stays free, in px, between the board and a part it would lie on: both are there to tap. */
const AIR = 8;

/** The boxes around `part`, the innermost first, up to the last one that can scroll. */
export function boxesAround(part: HTMLElement, view: Window): HTMLElement[] {
  const boxes: HTMLElement[] = [];
  let upTo = 0;
  for (let box = part.parentElement; box; box = box.parentElement) {
    boxes.push(box);
    if (/auto|scroll/.test(view.getComputedStyle(box).overflowY)) upTo = boxes.length;
  }
  return boxes.slice(0, upTo);
}

/** Where the board stands once whoever holds its question has put that right. */
export function standOf({ slots, bank }: Pick<RoomyBoard, 'slots' | 'bank'>): Stand {
  putRight(bank);
  let scrolled = 0;
  for (let box = bank.parentElement; box; box = box.parentElement) scrolled += box.scrollTop;
  const [{ top }, { bottom }] = [slots.getBoundingClientRect(), bank.getBoundingClientRect()];
  return { top: top + scrolled, bottom: bottom + scrolled };
}

/** How far the slots have risen, or what lies under the bank has sunk. */
const movedFrom = (stood: Stand, now: Stand): number =>
  Math.max(stood.top - now.top, now.bottom - stood.bottom);

/** The rows of the bank in which no card lies any more, the lowest first. */
function emptyRows({ bank, rooms }: Pick<RoomyBoard, 'bank' | 'rooms'>): (readonly Room[])[] {
  const taken = new Set(
    [...bank.children]
      .filter((child) => !rooms.some(({ element }) => element === child))
      .map((card) => (card as HTMLElement).offsetTop),
  );
  const rows = new Map<number, Room[]>();
  for (const room of rooms) {
    const { offsetTop } = room.element;
    if (!taken.has(offsetTop)) rows.set(offsetTop, [...(rows.get(offsetTop) ?? []), room]);
  }
  return [...rows].sort(([a], [b]) => b - a).map(([, row]) => row);
}

/**
 * Where a card comes back to without making the board higher, when its `own` room has given way: a
 * room that still stands, beside another card if there is one. Cards that come back share a row so,
 * and the other rows stay as low as they are.
 */
export function roomThatStands(own: Room, board: Pick<RoomyBoard, 'bank' | 'rooms'>): Room {
  const stands = ({ element, height }: Room) => element.style.height === height;
  if (stands(own)) return own;
  const alone = new Set(emptyRows(board).flat());
  const standing = board.rooms.filter(stands);
  return standing.find((room) => !alone.has(room)) ?? standing[0] ?? own;
}

/**
 * Makes the empty room of `board` as high as there is place for, in the present window and with
 * what has opened by now. True when that is not enough and the rooms have to go altogether: cards
 * lie beside them, and only when these close up is there place for the board.
 */
export function giveWay(board: RoomyBoard, view: Window): boolean {
  const { slots, bank, rooms, rowHeight, stood } = board;
  const boxes = boxesAround(bank, view);
  const liesOn = liesOnTheNext(bank.parentElement ?? bank, view);
  const tooHigh = () => Math.max(liesOn(), ...boxes.map(sticksOutOf));
  let air = 0;
  const lacking = () => {
    const now = standOf(board);
    if (liesOn() > 1) air = AIR;
    return Math.max(tooHigh(), liesOn() + air, stood ? movedFrom(stood, now) : 0);
  };

  // All of it first: what a long hint has taken comes back with a short one.
  slots.style.minHeight = rowHeight;
  for (const { element, height } of rooms) element.style.height = height;
  let lack = lacking();

  /** As low as it takes and no lower. A box that centres the board shows only half of what is
   * missing, so it takes a few looks. What does not help is taken back: beside a button that is as
   * high, the rooms cost no height. */
  const lower = (from: string, set: (height: string) => void) => {
    let height = Number.parseFloat(from) || 0;
    while (lack > 1 && height > 0) {
      const [lackBefore, heightBefore] = [lack, height];
      height = Math.max(0, height - lack);
      set(`${height}px`);
      lack = lacking();
      if (lack < lackBefore) continue;
      set(`${heightBefore}px`);
      lack = lacking();
      return;
    }
  };
  for (const row of emptyRows(board))
    lower(row[0]?.height ?? '', (height) => {
      for (const { element } of row) element.style.height = height;
    });
  lower(rowHeight, (height) => {
    slots.style.minHeight = height;
  });

  const before = tooHigh();
  if (rooms.length === 0 || before <= 1) return false;
  const scrolled = boxes.map((box) => box.scrollTop);
  const all = rooms.map(({ element }) => element.style);
  for (const style of all) style.display = 'none';
  const closedUp = tooHigh();
  for (const style of all) style.display = '';
  for (const [i, box] of boxes.entries()) box.scrollTop = scrolled[i] ?? 0;
  return closedUp < before - 1;
}
