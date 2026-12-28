// The solids of grade 1 and the forms each one is drawn in: a cube with every edge the same, a
// cuboid plainly longer one way than the other, and the round solids that stand as wrong
// answers. A form stands in a box of 120; `w` and `h` are its front face, and `depth` is how
// far its back face is shifted, to the right and up when positive, to the left and up when not.
export type SolidKind = 'cube' | 'box' | 'ball' | 'can' | 'hat';

export interface SolidForm {
  readonly id: string;
  readonly kind: SolidKind;
  readonly w: number;
  readonly h: number;
  readonly depth: number;
}

const form = (kind: SolidKind, n: number, w: number, h: number, depth: number): SolidForm => ({
  id: `${kind}-${n}`,
  kind,
  w,
  h,
  depth,
});

// Cubes in six sizes, seen from the right and from the left: the front face is always a square,
// so the child knows it by its equal edges and not by one posture. The depth goes with the edge:
// a large front face with little depth behind it would look like a flat box.
const CUBES: readonly SolidForm[] = [52, 57, 62, 67, 72, 77].flatMap((side, i) =>
  [0.36, 0.44].flatMap((share, j) => {
    const depth = Math.round(side * share);
    return [
      form('cube', i * 4 + j * 2 + 1, side, side, depth),
      form('cube', i * 4 + j * 2 + 2, side, side, -depth),
    ];
  }),
);

// Cuboids lying down and standing up, every one at least half as long again as it is wide, so
// none of them can be taken for a cube.
const BOXES: readonly SolidForm[] = [
  [92, 52],
  [84, 48],
  [90, 54],
  [78, 44],
  [88, 58],
  [72, 40],
].flatMap(([long, short], i) => [
  form('box', i * 4 + 1, long as number, short as number, 16),
  form('box', i * 4 + 2, short as number, long as number, 16),
  form('box', i * 4 + 3, long as number, short as number, -20),
  form('box', i * 4 + 4, short as number, long as number, -20),
]);

const ROUND: readonly SolidForm[] = [
  form('ball', 1, 76, 76, 0),
  form('ball', 2, 64, 64, 0),
  form('ball', 3, 84, 84, 0),
  form('can', 1, 52, 84, 0),
  form('can', 2, 60, 76, 0),
  form('can', 3, 46, 92, 0),
  form('hat', 1, 76, 88, 0),
  form('hat', 2, 64, 96, 0),
  form('hat', 3, 84, 78, 0),
];

export const SOLID_FORMS: readonly SolidForm[] = [...CUBES, ...BOXES, ...ROUND];

export const solidFormsOf = (kind: SolidKind): readonly SolidForm[] =>
  SOLID_FORMS.filter((one) => one.kind === kind);

export function solidFormById(id: string): SolidForm {
  const found = SOLID_FORMS.find((one) => one.id === id);
  if (!found) throw new Error(`grade 1: no solid form "${id}"`);
  return found;
}

/** A real thing whose solid is plain to see. Its name never carries the solid's name. */
export interface SolidObject {
  readonly id: string;
  readonly solid: SolidKind;
}

export const SOLID_OBJECTS: readonly SolidObject[] = [
  { id: 'dice', solid: 'cube' },
  { id: 'gift', solid: 'cube' },
  { id: 'crate', solid: 'cube' },
  { id: 'ice', solid: 'cube' },
  { id: 'toy-block', solid: 'cube' },
  { id: 'sugar-lump', solid: 'cube' },
  { id: 'brick', solid: 'box' },
  { id: 'fridge', solid: 'box' },
  { id: 'suitcase', solid: 'box' },
  { id: 'wardrobe', solid: 'box' },
  { id: 'eraser', solid: 'box' },
  { id: 'pencil-box', solid: 'box' },
  { id: 'milk-carton', solid: 'box' },
  { id: 'dictionary', solid: 'box' },
  // The wrong things: round, so neither a cube nor a cuboid, and enough of them that the same
  // three do not stand as the wrong answers to every question.
  { id: 'ball', solid: 'ball' },
  { id: 'marble', solid: 'ball' },
  { id: 'orange', solid: 'ball' },
  { id: 'can', solid: 'can' },
  { id: 'paper-roll', solid: 'can' },
  { id: 'candle', solid: 'can' },
  { id: 'party-hat', solid: 'hat' },
];

export const solidObjectsOf = (solid: SolidKind): readonly SolidObject[] =>
  SOLID_OBJECTS.filter((one) => one.solid === solid);
