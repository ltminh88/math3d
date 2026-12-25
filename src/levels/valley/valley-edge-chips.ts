// Where the three lengths of a stone block stand: beside the edge they belong to, outside the
// block and clear of each other. A length has a fixed size on the screen and a block has not, so
// a fixed distance on the board let the lengths cover a small block and lie on one another.
import type { XZ } from './valley-layout-types';

/** A stone block as it stands on the board: its centre and its width, height and depth. */
export interface BlockBox {
  readonly c: XZ;
  readonly size: readonly [w: number, h: number, d: number];
}

/** The edge a length belongs to: 0 the width, 1 the height, 2 the depth of the block. */
export interface BlockEdge {
  readonly of: BlockBox;
  readonly axis: 0 | 1 | 2;
}

export type Point3 = readonly [x: number, y: number, z: number];

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A length on the screen (px): the middle of its edge, a point farther out, and its own size. */
export interface EdgeChip extends Point {
  readonly outX: number;
  readonly outY: number;
  readonly width: number;
  readonly height: number;
}

/** Room between a length and its block, and between two lengths (px). */
const GAP = 3;
const QUARTER = Math.PI / 2;

/** How many quarter turns a block stands at. Halfway between two, two of its sides face the
 *  child: the one on the left counts as the front. */
export function quarterOf(turn: number): number {
  return ((Math.ceil(turn / QUARTER - 0.501) % 4) + 4) % 4;
}

/** Where a point of a block goes when the block turns about its middle (clockwise from above). */
export function turnedAbout(centre: XZ, turn: number, [x, y, z]: Point3): Point3 {
  const [dx, dz] = [x - centre[0], z - centre[1]];
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  return [centre[0] + dx * cos - dz * sin, y, centre[1] + dx * sin + dz * cos];
}

/** The eight corners of a block, from the board up. */
export function blockCorners({ c, size: [w, h, d] }: BlockBox): Point3[] {
  return [-1, 1].flatMap((x) =>
    [-1, 1].flatMap((z) => [0, h].map((y): Point3 => [c[0] + (x * w) / 2, y, c[1] + (z * d) / 2])),
  );
}

/** The middle of the edge a length stands at and the way out of the block, for a block turned by
 *  `quarter`: one length in front, the height on the left, the third on the right (as in the
 *  book). The height goes straight to the left on the screen, whatever side of the block is there
 *  (no `out`): at an edge that lies down it would read as its length. */
export function edgeInView(
  { of, axis }: BlockEdge,
  quarter: number,
): { readonly at: Point3; readonly out?: Point3 } {
  const sin = Math.round(Math.sin(quarter * QUARTER));
  const cos = Math.round(Math.cos(quarter * QUARTER));
  const [w, h, d] = of.size;
  const [across, deep] = quarter % 2 === 0 ? [w, d] : [d, w];
  /** `r` to the right and `f` to the front of the middle, `y` above the board. */
  const place = (r: number, y: number, f: number): Point3 => [
    of.c[0] + cos * r + sin * f,
    y,
    of.c[1] - sin * r + cos * f,
  ];
  if (axis === 1) return { at: place(-across / 2, h / 2, deep / 2) };
  const inFront = (axis === 0) === (quarter % 2 === 0);
  return inFront
    ? { at: place(0, 0, deep / 2), out: [sin, 0, cos] }
    : { at: place(across / 2, 0, 0), out: [cos, 0, -sin] };
}

interface Placed {
  x: number;
  y: number;
  readonly dx: number;
  readonly dy: number;
  readonly width: number;
  readonly height: number;
}

/** How far `a` has to go on outwards until it is clear of `b` (0: it is). */
function wayClear(a: Placed, b: Placed): number {
  const across = (a.width + b.width) / 2 + GAP;
  const down = (a.height + b.height) / 2 + GAP;
  const [x, y] = [a.x - b.x, a.y - b.y];
  if (Math.abs(x) >= across || Math.abs(y) >= down) return 0;
  const way = (step: number, at: number, room: number) =>
    Math.abs(step) < 1e-6
      ? Number.POSITIVE_INFINITY
      : (room - Math.sign(step) * at) / Math.abs(step);
  return Math.min(way(a.dx, x, across), way(a.dy, y, down));
}

/** A chip already standing on the board (a block's letter): its centre and size on the screen. */
export interface StandingChip {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** The centres of the lengths of one block: each goes straight out from its edge until it is
 *  outside the block's `outline` (its corners on the screen), clear of the other lengths and
 *  clear of the chips already standing there (the blocks' letters). */
export function edgeChipCentres(
  chips: readonly EdgeChip[],
  outline: readonly Point[] = [],
  standing: readonly StandingChip[] = [],
): Point[] {
  const placed = chips.map((chip): Placed => {
    const far = Math.hypot(chip.outX - chip.x, chip.outY - chip.y);
    // A way out that points at the child has no direction on the screen: go down, to the front.
    const [dx, dy] = far < 1e-6 ? [0, 1] : [(chip.outX - chip.x) / far, (chip.outY - chip.y) / far];
    const reach = Math.max(0, ...outline.map((p) => (p.x - chip.x) * dx + (p.y - chip.y) * dy));
    const own = (Math.abs(dx) * chip.width + Math.abs(dy) * chip.height) / 2;
    const way = reach + own + GAP;
    const { width, height } = chip;
    return { x: chip.x + dx * way, y: chip.y + dy * way, dx, dy, width, height };
  });
  // The one with the shorter way to go makes room; a few rounds settle three lengths. A letter
  // never moves: the length goes out past it.
  for (let round = 0; round < 6; round++) {
    for (const [i, a] of placed.entries())
      for (const b of placed.slice(i + 1)) {
        const [wayA, wayB] = [wayClear(a, b), wayClear(b, a)];
        const [mover, way] = wayA < wayB ? [a, wayA] : [b, wayB];
        if (!Number.isFinite(way)) continue;
        mover.x += mover.dx * way;
        mover.y += mover.dy * way;
      }
    for (const a of placed)
      for (const letter of standing) {
        const way = wayClear(a, { ...letter, dx: 0, dy: 0 });
        if (!Number.isFinite(way)) continue;
        a.x += a.dx * way;
        a.y += a.dy * way;
      }
  }
  return placed.map(({ x, y }) => ({ x, y }));
}
