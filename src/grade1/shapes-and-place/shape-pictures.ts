// Pictures built of flat shapes, for counting one kind of shape in them. A piece stands clear of
// its neighbours: the picture is 640 units wide, as the counting pictures are, so a piece of 112
// units is 56 px on an iPad and 44 px on a phone, and 24 units of air between two pieces stay
// over 8 px on both, so two pieces never join into another shape between them.
import type { FlatShapeKind } from './flat-shape-forms';

export const PICTURE_WIDTH = 640;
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
): ShapePiece => ({ shape, x, y, w, h, colour, ...(turn ? { turn } : {}) });

export const SHAPE_PICTURES: readonly ShapePicture[] = [
  {
    id: 'house',
    pieces: [
      piece('triangle', 215, 84, 300, 140, 0),
      piece('circle', 540, 88, 132, 132, 3),
      piece('square', 165, 300, 176, 176, 1),
      piece('rectangle', 375, 300, 112, 176, 4),
      piece('square', 540, 300, 112, 112, 2),
    ],
  },
  {
    id: 'rocket',
    pieces: [
      piece('triangle', 320, 92, 170, 150, 0),
      piece('rectangle', 320, 300, 124, 190, 1),
      piece('triangle', 140, 320, 140, 140, 4, 180),
      piece('triangle', 500, 320, 140, 140, 2, 180),
      piece('circle', 100, 88, 112, 112, 3),
      piece('circle', 540, 88, 112, 112, 5),
    ],
  },
  {
    id: 'truck',
    pieces: [
      piece('rectangle', 180, 185, 260, 150, 1),
      piece('rectangle', 470, 186, 112, 168, 0),
      piece('circle', 140, 352, 112, 112, 5),
      piece('circle', 470, 352, 112, 112, 3),
      piece('triangle', 305, 352, 130, 112, 4),
    ],
  },
  {
    id: 'fish',
    pieces: [
      piece('rectangle', 72, 315, 112, 170, 2),
      piece('triangle', 275, 230, 170, 240, 0, 90),
      piece('triangle', 510, 240, 130, 170, 4, -90),
      piece('circle', 70, 70, 112, 112, 1),
      piece('circle', 560, 70, 112, 112, 3),
    ],
  },
  {
    id: 'boat',
    pieces: [
      piece('triangle', 245, 125, 180, 190, 5),
      piece('triangle', 455, 145, 150, 150, 1),
      piece('rectangle', 310, 305, 320, 120, 4),
      piece('circle', 72, 76, 112, 112, 3),
      piece('triangle', 560, 320, 112, 130, 0, 90),
    ],
  },
  {
    id: 'robot',
    pieces: [
      piece('rectangle', 320, 105, 250, 150, 1),
      piece('circle', 100, 105, 112, 112, 3),
      piece('circle', 540, 105, 112, 112, 5),
      piece('square', 320, 305, 180, 180, 2),
      piece('rectangle', 105, 305, 112, 180, 0),
      piece('rectangle', 535, 305, 112, 180, 4),
    ],
  },
  {
    id: 'castle',
    pieces: [
      piece('triangle', 130, 64, 170, 112, 0),
      piece('triangle', 510, 64, 170, 112, 4),
      piece('circle', 320, 64, 112, 112, 3),
      piece('rectangle', 130, 260, 144, 220, 1),
      piece('rectangle', 510, 260, 144, 220, 5),
      piece('rectangle', 320, 330, 186, 124, 2),
    ],
  },
  {
    id: 'kite',
    pieces: [
      piece('square', 270, 200, 130, 130, 0, 45),
      piece('triangle', 505, 100, 130, 150, 2, 90),
      piece('triangle', 505, 305, 130, 150, 4, 90),
      piece('circle', 96, 336, 112, 112, 3),
      piece('circle', 96, 80, 112, 112, 5),
    ],
  },
  {
    id: 'flower',
    pieces: [
      piece('square', 130, 105, 130, 130, 5),
      piece('square', 510, 105, 130, 130, 0),
      piece('circle', 320, 140, 140, 140, 3),
      piece('rectangle', 320, 320, 112, 170, 2),
      piece('triangle', 135, 325, 120, 150, 1, -90),
      piece('triangle', 505, 325, 120, 150, 4, 90),
    ],
  },
  {
    id: 'train',
    pieces: [
      piece('circle', 95, 64, 112, 112, 4),
      piece('square', 575, 60, 112, 112, 3),
      piece('rectangle', 215, 209, 300, 130, 0),
      piece('square', 465, 209, 130, 130, 1),
      piece('circle', 150, 356, 112, 112, 5),
      piece('circle', 465, 356, 112, 112, 2),
    ],
  },
];

export const countOfKind = (picture: ShapePicture, kind: FlatShapeKind): number =>
  picture.pieces.filter((one) => one.shape === kind).length;

/**
 * The kinds a picture may be asked about: the kinds it holds, and never the rectangle where a
 * square stands, because a square counted as a rectangle would make two answers right.
 */
export function askedKinds(picture: ShapePicture): readonly FlatShapeKind[] {
  const kinds = [...new Set(picture.pieces.map((one) => one.shape))];
  return kinds.filter((kind) => kind !== 'rectangle' || countOfKind(picture, 'square') === 0);
}
