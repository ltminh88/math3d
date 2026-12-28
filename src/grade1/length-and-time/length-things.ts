// The things whose length a child compares and measures, and how long such a thing really is, in
// whole centimetres. A drawn length always stands inside its thing's range, so an eraser is never
// longer than a comb. Their names live in lengths-strings.ts.
export const LENGTH_THINGS = {
  pencil: { from: 7, to: 15 },
  crayon: { from: 6, to: 9 },
  eraser: { from: 3, to: 5 },
  leaf: { from: 5, to: 12 },
  key: { from: 4, to: 7 },
  comb: { from: 10, to: 15 },
  toothbrush: { from: 12, to: 15 },
  ribbon: { from: 2, to: 15 },
} as const;

export type LengthThingId = keyof typeof LENGTH_THINGS;

export const LENGTH_THING_IDS = Object.keys(LENGTH_THINGS) as readonly LengthThingId[];

/** Every whole-centimetre length this thing may be drawn at. */
export const lengthsOf = (thing: LengthThingId): readonly number[] => {
  const { from, to } = LENGTH_THINGS[thing];
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
};

/** One thing in a length picture: what it is, how long, its colour, and how thick it is drawn. */
export interface LengthObject {
  readonly thing: LengthThingId;
  /** Whole centimetres, inside the thing's range. */
  readonly length: number;
  /** A colour of the palette, 0 to 3. It never tells the answer: letters and names do. */
  readonly colour: number;
  /** Drawn thicker or thinner than its kind usually is: a short thick thing beside a long thin. */
  readonly build?: 'thick' | 'thin';
}
