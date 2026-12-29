// Pictures built of flat shapes, for counting one kind of shape in them: a row of houses, a
// train, a sailing boat. Pieces of one thing stand 24 to 30 units apart, things farther, so no
// two pieces join into another shape. At 560 units wide a piece of 112 stays over 56 px on a low
// iPad window and over 44 px on a phone; three to five pieces come and go between questions.
import type { FlatShapeKind } from './flat-shape-forms';
import { MORE_SHAPE_PICTURES } from './shape-pictures-more';

export const PICTURE_WIDTH = 560;
export const PICTURE_HEIGHT = 416;

export interface ShapePiece {
  readonly shape: FlatShapeKind;
  /** The middle of the piece, and the box it is drawn in before it is turned. */
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly turn?: number;
  /** Its colour in the palette; a picture's palette may turn, the shapes stay. */
  readonly colour: number;
  /** A piece that is only sometimes in the picture. */
  readonly optional?: boolean;
}

export interface ShapePicture {
  readonly id: string;
  readonly pieces: readonly ShapePiece[];
}

const piece = (
  shape: FlatShapeKind,
  x: number,
  y: number,
  w: number,
  h: number,
  colour: number,
  turn = 0,
  optional = false,
): ShapePiece => ({
  shape,
  x,
  y,
  w,
  h,
  colour,
  ...(turn ? { turn } : {}),
  ...(optional ? { optional } : {}),
});

/** A piece of 112 in one cell of the four-by-three grid the pictures are laid out on. */
const cell = (
  shape: FlatShapeKind,
  column: number,
  row: number,
  colour: number,
  turn = 0,
  optional = false,
): ShapePiece => piece(shape, 76 + column * 136, 72 + row * 136, 112, 112, colour, turn, optional);

const picture = (id: string, pieces: readonly ShapePiece[]): ShapePicture => ({ id, pieces });

export const SHAPE_PICTURES: readonly ShapePicture[] = [
  // A row of houses, a tree, the sun and bushes.
  picture('houses', [
    cell('triangle', 0, 0, 0),
    cell('triangle', 1, 0, 4),
    cell('triangle', 2, 0, 2),
    cell('square', 0, 1, 1),
    cell('square', 1, 1, 3),
    cell('square', 2, 1, 5),
    cell('circle', 3, 0, 3, 0, true),
    cell('triangle', 3, 1, 2, 0, true),
    cell('circle', 0, 2, 2, 0, true),
    cell('triangle', 1, 2, 3, 0, true),
    cell('circle', 2, 2, 1, 0, true),
    cell('square', 3, 2, 4, 0, true),
  ]),
  // A train: windows over two carriages, four wheels under them.
  picture('train', [
    cell('square', 0, 0, 3),
    cell('square', 1, 0, 5, 0, true),
    cell('square', 2, 0, 1, 0, true),
    piece('rectangle', 144, 208, 168, 112, 0),
    piece('rectangle', 416, 208, 168, 112, 2),
    cell('circle', 0, 2, 5),
    cell('circle', 1, 2, 3),
    cell('square', 3, 0, 2, 0, true),
    cell('circle', 2, 2, 4),
    cell('circle', 3, 2, 1, 0, true),
  ]),
  // A sailing boat: sails over a hull, waves and the sun.
  picture('boat', [
    cell('triangle', 1, 0, 5),
    cell('triangle', 2, 0, 1, 0, true),
    cell('circle', 3, 0, 3, 0, true),
    cell('triangle', 0, 1, 2, 0, true),
    cell('triangle', 1, 1, 4),
    cell('triangle', 2, 1, 0),
    piece('rectangle', 280, 344, 224, 112, 4),
    cell('triangle', 3, 1, 3, 0, true),
    cell('circle', 0, 2, 2, 0, true),
    cell('circle', 3, 2, 1),
  ]),
  // A rocket between stars, a window each side of its body.
  picture('rocket', [
    cell('circle', 0, 0, 3, 0, true),
    cell('triangle', 1, 0, 0),
    cell('triangle', 2, 0, 4, 0, true),
    cell('circle', 3, 0, 5, 0, true),
    cell('circle', 0, 1, 1),
    piece('rectangle', 280, 240, 112, 168, 1),
    cell('circle', 3, 1, 2),
    cell('triangle', 0, 2, 4, 180),
    cell('triangle', 3, 2, 2, 180, true),
  ]),
  // A robot: ears, a head, arms, a body and legs.
  picture('robot', [
    cell('circle', 0, 0, 3),
    cell('square', 1, 0, 1),
    cell('square', 2, 0, 5, 0, true),
    cell('circle', 3, 0, 4, 0, true),
    piece('rectangle', 76, 240, 112, 168, 0),
    cell('square', 1, 1, 2),
    cell('square', 2, 1, 3),
    piece('rectangle', 484, 240, 112, 168, 4, 0, true),
    cell('square', 1, 2, 1),
    cell('square', 2, 2, 5, 0, true),
  ]),
  // A castle: roofs on two towers, a gate between them, the sun.
  picture('castle', [
    cell('triangle', 0, 0, 0),
    cell('triangle', 1, 0, 4, 0, true),
    cell('circle', 2, 0, 3, 0, true),
    cell('triangle', 3, 0, 2),
    piece('rectangle', 76, 240, 112, 168, 1),
    cell('square', 1, 1, 5),
    cell('square', 2, 1, 3, 0, true),
    piece('rectangle', 484, 240, 112, 168, 5),
    cell('square', 1, 2, 2),
    cell('square', 2, 2, 0, 0, true),
  ]),
  // A row of trees under the sun.
  picture('trees', [
    cell('triangle', 0, 0, 2),
    cell('triangle', 1, 0, 1),
    cell('triangle', 2, 0, 5),
    cell('circle', 3, 0, 3, 0, true),
    piece('rectangle', 76, 240, 112, 168, 4),
    piece('rectangle', 212, 240, 112, 168, 0),
    piece('rectangle', 348, 240, 112, 168, 2),
    cell('triangle', 3, 1, 4, 0, true),
    cell('triangle', 3, 2, 1, 0, true),
  ]),
  // Strings of flags: triangles over squares over long flags, a balloon.
  picture('flags', [
    cell('triangle', 0, 0, 0, 180),
    cell('triangle', 1, 0, 2, 180),
    cell('triangle', 2, 0, 4, 180),
    cell('triangle', 3, 0, 1, 180, true),
    cell('square', 0, 1, 3),
    cell('square', 1, 1, 5),
    cell('square', 2, 1, 1, 0, true),
    cell('circle', 3, 1, 2, 0, true),
    piece('rectangle', 144, 344, 168, 112, 2),
    piece('rectangle', 416, 344, 168, 112, 0, 0, true),
  ]),
  // A bus: windows over its body and a door, wheels under it, the sun.
  picture('bus', [
    cell('square', 0, 0, 3),
    cell('square', 1, 0, 5),
    cell('square', 2, 0, 1, 0, true),
    cell('circle', 3, 0, 3, 0, true),
    piece('rectangle', 212, 208, 280, 112, 2),
    piece('rectangle', 484, 240, 112, 168, 0, 0, true),
    cell('circle', 0, 2, 5),
    cell('circle', 1, 2, 4, 0, true),
    cell('circle', 2, 2, 1),
  ]),
  // A garden: flower heads over square beds, a path and leaves.
  picture('garden', [
    cell('circle', 0, 0, 3),
    cell('circle', 1, 0, 4),
    cell('circle', 2, 0, 5),
    cell('circle', 3, 0, 2, 0, true),
    cell('square', 0, 1, 0, 0, true),
    cell('square', 1, 1, 2),
    cell('square', 2, 1, 1, 0, true),
    cell('circle', 3, 1, 0, 0, true),
    piece('rectangle', 144, 344, 168, 112, 2),
    cell('triangle', 2, 2, 2, -90, true),
    cell('triangle', 3, 2, 4, 90),
  ]),
  ...MORE_SHAPE_PICTURES,
];
