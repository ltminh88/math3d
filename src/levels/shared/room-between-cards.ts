// Where the cards of a level (leave button, guide, zoom group, progress, panel) leave room for the
// scene behind them. They stand in other places on every screen, so the room is measured: of all
// rectangles between their edges that no card reaches into, the one that shows the subject largest.
import type { LevelContext } from './level-types';

export interface Edges {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export interface Room {
  /** CSS px between each side of the canvas and the room. */
  readonly coverLeft: number;
  readonly coverTop: number;
  readonly coverRight: number;
  readonly coverBottom: number;
  /** CSS px that one world unit of the subject gets in it. */
  readonly scale: number;
  /**
   * What the camera truly gives a unit in it, when that differs from `scale`:
   * rooms are compared by this, while `scale` keeps its plain meaning for the
   * backdrop threshold. Absent when the subject has no `scaleIn`.
   */
  readonly score?: number;
}

/** CSS px on each side of something. */
export interface Margins {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

const NO_MARGINS: Margins = { left: 0, top: 0, right: 0, bottom: 0 };

/** What has to stay visible, across and up the screen (world units), and the room its labels take
 *  around it: they are as large on every screen. */
export interface Subject {
  readonly width: number;
  readonly height: number;
  readonly labels?: Margins;
  /** CSS px one world unit truly gets in a room of this size on this canvas, when the
   *  camera's own fit (labels, pitch) makes `min(width, height)` a lie. */
  readonly scaleIn?: (roomWidth: number, roomHeight: number, canvas: Edges) => number;
}

/** Which side of the cards the room lies on: beside them, or below/above them. */
export type RoomSide = 'beside' | 'below';

export const sideOfRoom = (room: Room): RoomSide =>
  room.coverLeft + room.coverRight >= room.coverTop + room.coverBottom ? 'beside' : 'below';

const reachesInto = (card: Edges, room: Edges): boolean =>
  card.left < room.right &&
  room.left < card.right &&
  card.top < room.bottom &&
  room.top < card.bottom;

/** Rooms whose subject differs by less than this are equally good: then the wider one wins. */
const SAME_SIZE = 1.001;

/** `reserved`: strips along the edges of the canvas where a notch or the home bar lies over it. */
export function roomBetweenCards(
  canvas: Edges,
  cards: readonly Edges[],
  subject: Subject,
  reserved: Margins = NO_MARGINS,
  onlySide?: RoomSide,
): Room {
  const { labels = NO_MARGINS } = subject;
  const open: Edges = {
    left: canvas.left + reserved.left,
    top: canvas.top + reserved.top,
    right: canvas.right - reserved.right,
    bottom: canvas.bottom - reserved.bottom,
  };
  let best = open;
  let bestScale = 0;
  let bestScore = 0;
  let bestArea = 0;
  const consider = (room: Edges): void => {
    const width = room.right - room.left - labels.left - labels.right;
    const height = room.bottom - room.top - labels.top - labels.bottom;
    if (width <= 0 || height <= 0) return;
    const scale = Math.min(width / subject.width, height / subject.height);
    const score = subject.scaleIn
      ? subject.scaleIn(room.right - room.left, room.bottom - room.top, canvas)
      : scale;
    const area = width * height;
    if (score * SAME_SIZE < bestScore || (score < bestScore * SAME_SIZE && area <= bestArea))
      return;
    if (cards.some((card) => reachesInto(card, room))) return;
    if (
      onlySide &&
      sideOfRoom({
        coverLeft: room.left - canvas.left,
        coverTop: room.top - canvas.top,
        coverRight: canvas.right - room.right,
        coverBottom: canvas.bottom - room.bottom,
        scale,
      }) !== onlySide
    )
      return;
    best = room;
    bestScale = scale;
    bestScore = score;
    bestArea = area;
  };
  for (const left of [open.left, ...cards.map((c) => c.right)])
    for (const top of [open.top, ...cards.map((c) => c.bottom)])
      for (const right of [open.right, ...cards.map((c) => c.left)])
        for (const bottom of [open.bottom, ...cards.map((c) => c.top)])
          consider({ left, top, right, bottom });
  return {
    coverLeft: best.left - canvas.left,
    coverTop: best.top - canvas.top,
    coverRight: canvas.right - best.right,
    coverBottom: canvas.bottom - best.bottom,
    scale: bestScale,
    ...(subject.scaleIn ? { score: bestScore } : {}),
  };
}

/** The strips the screen reserves, as level-host.css passes them on. */
function reservedIn(ui: HTMLElement): Margins {
  const style = getComputedStyle(ui);
  const strip = (side: keyof Margins): number =>
    Number.parseFloat(style.getPropertyValue(`--safe-${side}`)) || 0;
  return {
    left: strip('left'),
    top: strip('top'),
    right: strip('right'),
    bottom: strip('bottom'),
  };
}

/**
 * Chooses the room for one question: a fresh choice takes the biggest picture, but while
 * the child answers, a panel growing with a hint keeps the side already chosen — unless
 * the other side is a third bigger again, or the chosen side has no room left. Each
 * window size keeps its own side, so turning the device and turning it back returns to
 * the side that size had; only a new question chooses fresh.
 */
export interface RoomChooser {
  choose(
    canvas: Edges,
    cards: readonly Edges[],
    subject: Subject,
    reserved: Margins,
    fresh: boolean,
  ): Room;
}

export function createRoomChooser(): RoomChooser {
  /** The side taken for this question, for every window size it has been seen in. */
  const sides = new Map<string, RoomSide>();
  return {
    choose(canvas, cards, subject, reserved, fresh) {
      if (fresh) sides.clear();
      const size = `${Math.round(canvas.right - canvas.left)}x${Math.round(canvas.bottom - canvas.top)}`;
      const side = sides.get(size);
      const best = roomBetweenCards(canvas, cards, subject, reserved);
      if (side && sideOfRoom(best) !== side) {
        const kept = roomBetweenCards(canvas, cards, subject, reserved, side);
        const scoreOf = (room: Room): number => room.score ?? room.scale;
        if (kept.scale > 0 && scoreOf(best) < scoreOf(kept) * (4 / 3)) return kept;
      }
      sides.set(size, sideOfRoom(best));
      return best;
    },
  };
}

/** The room beside `cards` and the two every level has: leave button and zoom group. */
export function roomInLevel(
  { canvas, ui }: Pick<LevelContext, 'canvas' | 'ui'>,
  cards: readonly HTMLElement[],
  subject: Subject,
  chooser?: RoomChooser,
  fresh = true,
): Room {
  const boxes = [...cards, ...ui.querySelectorAll<HTMLElement>('.level-leave, .level-zoom')]
    .map((card) => card.getBoundingClientRect())
    .filter((box) => box.height > 0);
  const frame = canvas.getBoundingClientRect();
  const reserved = reservedIn(ui);
  return chooser
    ? chooser.choose(frame, boxes, subject, reserved, fresh)
    : roomBetweenCards(frame, boxes, subject, reserved);
}
