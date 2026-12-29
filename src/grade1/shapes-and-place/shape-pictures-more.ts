// Two more counting pictures, built for the rectangle: neither holds a square, so the
// rectangle may be asked for in them, and their rectangles come and go on the top row, so
// the count changes between questions. Nothing stands on a piece that may be away: the
// crates and books that may be away are the top row, and what is beside them is a flag
// or a ball, which hangs or rests there either way, mirrored or not.
import type { FlatShapeKind } from './flat-shape-forms';
import type { ShapePicture, ShapePiece } from './shape-pictures';

const piece = (
  shape: FlatShapeKind,
  x: number,
  y: number,
  w: number,
  h: number,
  colour: number,
  optional = false,
): ShapePiece => ({ shape, x, y, w, h, colour, ...(optional ? { optional } : {}) });

/** A crate or a lying book: 168 long, 112 short, in the left or the middle place of a row. */
const long = (x: number, y: number, colour: number, optional = false): ShapePiece =>
  piece('rectangle', x, y, 168, 112, colour, optional);

/** A piece of 112 in the right-hand place of a row, or a wheel under the wagon. */
const round = (
  shape: FlatShapeKind,
  x: number,
  y: number,
  colour: number,
  optional = false,
): ShapePiece => piece(shape, x, y, 112, 112, colour, optional);

export const MORE_SHAPE_PICTURES: readonly ShapePicture[] = [
  // A freight wagon: crates in two rows over four wheels, a flag and the sun beside them.
  {
    id: 'freight',
    pieces: [
      long(104, 72, 0, true),
      long(296, 72, 2, true),
      round('triangle', 484, 72, 4, true),
      long(104, 208, 1),
      long(296, 208, 3),
      round('circle', 484, 208, 5, true),
      round('circle', 76, 344, 5),
      round('circle', 212, 344, 3, true),
      round('circle', 348, 344, 1),
      round('circle', 484, 344, 0, true),
    ],
  },
  // A shelf of lying books, a ball and flags beside them.
  {
    id: 'shelf',
    pieces: [
      long(104, 72, 2, true),
      long(296, 72, 4, true),
      round('circle', 484, 72, 0, true),
      long(104, 208, 5),
      long(296, 208, 1),
      round('triangle', 484, 208, 3, true),
      long(104, 344, 3),
      round('circle', 292, 344, 4),
      round('triangle', 484, 344, 2, true),
    ],
  },
];
