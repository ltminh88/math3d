// Where the things of a picture stand, in units of the drawing. One thing with the air around it
// is a cell of 128 and its ground 112, so on the child's iPad a ground is at least 56 px and on a
// phone at least 44 px, even twenty things with a number pad under them; the air between two
// grounds is the other 16. Few things stand in a narrower drawing and so are drawn larger: up to
// twelve things stand three to a row, so five things are two rows and stay finger-sized in the
// narrow picture room of a small landscape phone, where five in one row would shrink under 44 px.
import { mulberry32 } from '../../learning/seeded-rng';

export const CELL = 128;
export const GROUND = 112;
export const PER_ROW = 5;

export interface Spot {
  readonly x: number;
  readonly y: number;
  /** How far a strewn thing's picture is shifted inside its ground, and turned, in degrees. */
  readonly dx?: number;
  readonly dy?: number;
  readonly turn?: number;
  readonly className?: string;
}

export interface Layout {
  readonly spots: readonly Spot[];
  readonly width: number;
  readonly height: number;
}

interface GridShape {
  readonly perRow?: number;
  /** Columns the drawing is wide; a short last row is centred in them unless `left`. */
  readonly columns?: number;
  readonly left?: boolean;
  readonly x?: number;
  readonly y?: number;
  /** Centre-to-centre distance, when a picture must stand narrower than a cell. */
  readonly pitch?: number;
}

/** The shape of a picture of things to count: three to a row up to twelve, then five. */
export const countingShape = (count: number): GridShape =>
  count <= 12 ? { perRow: 3 } : { perRow: PER_ROW };

/** Spots in rows, five to a row unless told otherwise. */
export function gridSpots(count: number, shape: GridShape = {}): Layout {
  const perRow = shape.perRow ?? PER_ROW;
  const pitch = shape.pitch ?? CELL;
  const columns = shape.columns ?? Math.max(3, Math.min(perRow, count));
  const rows = Math.max(1, Math.ceil(count / perRow));
  const spots: Spot[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, count - row * perRow);
    const firstColumn = shape.left ? 0 : (columns - inRow) / 2;
    spots.push({
      x: (shape.x ?? 0) + (firstColumn + (i % perRow)) * pitch + pitch / 2,
      y: (shape.y ?? 0) + row * pitch + pitch / 2,
    });
  }
  return { spots, width: columns * pitch, height: rows * pitch };
}

/**
 * Things strewn about: the seed chooses which cells of a grid with spare cells the things stand
 * in, so the picture is truly scattered, while the grounds keep their grid and the air between
 * them stays. Each thing's picture is also shifted and turned inside its ground. The same seed
 * strews the same way, so a picture is drawn alike every time.
 */
export function strewnSpots(count: number, seed: number, shape: GridShape = {}): Layout {
  const rng = mulberry32(seed);
  let columns = shape.perRow ?? PER_ROW;
  if (columns === 3 && shape.columns === undefined && count >= 7) columns = 4;
  const rows = Math.max(1, Math.ceil((count + 1) / columns));
  const cells = Array.from({ length: rows * columns }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cells[i], cells[j]] = [cells[j] as number, cells[i] as number];
  }
  const chosen = cells.slice(0, count).sort((a, b) => a - b);
  const spots = chosen.map((cell) => ({
    x: (shape.x ?? 0) + (cell % columns) * CELL + CELL / 2,
    y: (shape.y ?? 0) + Math.floor(cell / columns) * CELL + CELL / 2,
    dx: (rng() * 2 - 1) * 12,
    dy: (rng() * 2 - 1) * 12,
    turn: (rng() * 2 - 1) * 14,
  }));
  return { spots, width: columns * CELL, height: rows * CELL };
}
