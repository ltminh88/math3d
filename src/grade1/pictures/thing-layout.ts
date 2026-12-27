// Where the things of a picture stand, in units of the drawing. One thing with the air around it
// is a cell of 128 and its ground 112, so on the child's iPad a ground is at least 56 px and on a
// phone at least 44 px, even twenty things with a number pad under them; the air between two
// grounds is the other 16. Few things stand in a narrower drawing and so are drawn larger.
import { mulberry32 } from '../../learning/seeded-rng';

export const CELL = 128;
export const GROUND = 112;
export const PER_ROW = 5;

export interface Spot {
  readonly x: number;
  readonly y: number;
  /** How far a strewn thing is turned, in degrees. */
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
}

/** Spots in rows, five to a row unless told otherwise. */
export function gridSpots(count: number, shape: GridShape = {}): Layout {
  const perRow = shape.perRow ?? PER_ROW;
  const columns = shape.columns ?? Math.max(3, Math.min(perRow, count));
  const rows = Math.max(1, Math.ceil(count / perRow));
  const spots: Spot[] = [];
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, count - row * perRow);
    const firstColumn = shape.left ? 0 : (columns - inRow) / 2;
    spots.push({
      x: (shape.x ?? 0) + (firstColumn + (i % perRow)) * CELL + CELL / 2,
      y: (shape.y ?? 0) + row * CELL + CELL / 2,
    });
  }
  return { spots, width: columns * CELL, height: rows * CELL };
}

/**
 * The same rows, strewn: each thing is nudged and turned by the seed, never so far that two
 * grounds meet. The same seed strews the same way, so a picture is drawn alike every time.
 */
export function strewnSpots(count: number, seed: number, shape: GridShape = {}): Layout {
  const rng = mulberry32(seed);
  const laid = gridSpots(count, shape);
  const spots = laid.spots.map((spot) => ({
    x: spot.x + (rng() * 2 - 1) * 6,
    y: spot.y + (rng() * 2 - 1) * 6,
    turn: (rng() * 2 - 1) * 12,
  }));
  return { ...laid, spots };
}
