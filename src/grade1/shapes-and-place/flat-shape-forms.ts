// The four flat shapes of grade 1 and the forms each one is drawn in: triangles pointing every
// way, squares turned on a corner, rectangles standing upright, so a child knows a shape by its
// sides and not by the posture it usually stands in. A form stands in a box of 120; its outline
// is the points of its corners, or the radius of its circle.
export type FlatShapeKind = 'triangle' | 'square' | 'rectangle' | 'circle';

export const FLAT_SHAPE_KINDS: readonly FlatShapeKind[] = [
  'triangle',
  'square',
  'rectangle',
  'circle',
];

export interface FlatShapeForm {
  readonly id: string;
  readonly kind: FlatShapeKind;
  /** The corners of a triangle, in its box. */
  readonly points?: readonly (readonly [number, number])[];
  /** The width and height of a square or a rectangle before it is turned. */
  readonly w?: number;
  readonly h?: number;
  /** How far a square or a rectangle is turned, in degrees. */
  readonly turn?: number;
  readonly radius?: number;
}

const triangle = (n: number, points: readonly (readonly [number, number])[]): FlatShapeForm => ({
  id: `triangle-${n}`,
  kind: 'triangle',
  points,
});
const square = (n: number, side: number, turn = 0): FlatShapeForm => ({
  id: `square-${n}`,
  kind: 'square',
  w: side,
  h: side,
  turn,
});
const rectangle = (n: number, w: number, h: number, turn = 0): FlatShapeForm => ({
  id: `rectangle-${n}`,
  kind: 'rectangle',
  w,
  h,
  turn,
});
const circle = (n: number, radius: number): FlatShapeForm => ({
  id: `circle-${n}`,
  kind: 'circle',
  radius,
});

export const FLAT_SHAPE_FORMS: readonly FlatShapeForm[] = [
  triangle(1, [
    [60, 14],
    [106, 94],
    [14, 94],
  ]),
  triangle(2, [
    [14, 26],
    [106, 26],
    [60, 106],
  ]),
  triangle(3, [
    [26, 14],
    [106, 60],
    [26, 106],
  ]),
  triangle(4, [
    [94, 14],
    [14, 60],
    [94, 106],
  ]),
  triangle(5, [
    [18, 18],
    [18, 102],
    [102, 102],
  ]),
  triangle(6, [
    [18, 18],
    [102, 18],
    [102, 102],
  ]),
  triangle(7, [
    [60, 8],
    [92, 108],
    [28, 108],
  ]),
  triangle(8, [
    [60, 34],
    [112, 92],
    [8, 92],
  ]),
  triangle(9, [
    [30, 16],
    [108, 84],
    [16, 100],
  ]),
  triangle(10, [
    [88, 12],
    [104, 100],
    [12, 78],
  ]),
  square(1, 84),
  square(2, 64),
  square(3, 76, 45),
  square(4, 84, 20),
  square(5, 72, 30),
  square(6, 92, 10),
  square(7, 58),
  square(8, 80, 35),
  // Every rectangle is at least half as long again as it is wide, so it can never be taken for
  // a square, and some stand upright with the long side up and down.
  rectangle(1, 108, 64),
  rectangle(2, 64, 108),
  rectangle(3, 112, 56),
  rectangle(4, 56, 112),
  rectangle(5, 96, 60, 18),
  rectangle(6, 60, 96, -15),
  rectangle(7, 88, 56, 28),
  rectangle(8, 116, 72),
  circle(1, 56),
  circle(2, 48),
  circle(3, 40),
  circle(4, 52),
  circle(5, 44),
  circle(6, 38),
];

export const formsOf = (kind: FlatShapeKind): readonly FlatShapeForm[] =>
  FLAT_SHAPE_FORMS.filter((form) => form.kind === kind);

export function formById(id: string): FlatShapeForm {
  const form = FLAT_SHAPE_FORMS.find((one) => one.id === id);
  if (!form) throw new Error(`grade 1: no flat shape form "${id}"`);
  return form;
}

/** The outline of a form in its box of 120: corners, or the radius of a circle. */
export function outlineOf(form: FlatShapeForm): {
  readonly points?: readonly (readonly [number, number])[];
  readonly radius?: number;
} {
  if (form.radius !== undefined) return { radius: form.radius };
  if (form.points) return { points: form.points };
  const w = form.w ?? 0;
  const h = form.h ?? 0;
  const turn = ((form.turn ?? 0) * Math.PI) / 180;
  const corners: readonly (readonly [number, number])[] = [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ];
  return {
    points: corners.map(([x, y]) => [
      60 + x * Math.cos(turn) - y * Math.sin(turn),
      60 + x * Math.sin(turn) + y * Math.cos(turn),
    ]),
  };
}

/** The colours a shape is drawn in. Colour is never the only difference between two answers. */
export const SHAPE_COLOURS: readonly string[] = [
  '#e4572e',
  '#2e86de',
  '#1faa59',
  '#f2a007',
  '#8854d0',
  '#e84393',
];

/** A drawing of one form in one colour, as an answer button carries it: `triangle-3:1`. */
export const drawingOf = (form: FlatShapeForm, colour: number): string => `${form.id}:${colour}`;

/** Real things whose shape is plain to see, for the higher tiers. */
export interface ShapeObject {
  readonly id: string;
  readonly shape: FlatShapeKind;
}

export const SHAPE_OBJECTS: readonly ShapeObject[] = [
  { id: 'plate', shape: 'circle' },
  { id: 'coin', shape: 'circle' },
  { id: 'wheel', shape: 'circle' },
  { id: 'wall-clock', shape: 'circle' },
  { id: 'book', shape: 'rectangle' },
  { id: 'door', shape: 'rectangle' },
  { id: 'phone', shape: 'rectangle' },
  { id: 'board', shape: 'rectangle' },
  { id: 'envelope', shape: 'rectangle' },
  { id: 'handkerchief', shape: 'square' },
  { id: 'sticky-note', shape: 'square' },
  { id: 'floor-tile', shape: 'square' },
  { id: 'square-cake', shape: 'square' },
  { id: 'flag', shape: 'triangle' },
  { id: 'roof', shape: 'triangle' },
  { id: 'road-sign', shape: 'triangle' },
  { id: 'tent', shape: 'triangle' },
];
