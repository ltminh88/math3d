// The pictures of the shapes-and-place block: plain data, as in grade1-scenes.ts, which holds
// the union of every kind. Kept apart only so neither file outgrows its room.

/** One flat shape, drawn large: the child names it. */
export interface OneFlatShapeScene {
  readonly kind: 'g1-one-flat-shape';
  /** The form of the shape, as flat-shape-forms.ts names it. */
  readonly form: string;
  readonly colour: number;
}

/** A real thing whose shape is plain: a plate, a book, a flag. */
export interface ShapeObjectScene {
  readonly kind: 'g1-shape-object';
  readonly object: string;
}

/** A picture built of flat shapes, one kind of them to count by touching every piece. */
export interface ShapePictureScene {
  readonly kind: 'g1-shape-picture';
  readonly picture: string;
  /** The kind of shape asked for; the last hint rings one piece of it as an example. */
  readonly asked: string;
  /** The places of the pieces that stand in the picture this time. */
  readonly pieces: readonly number[];
  /** Colour and mirroring only, so the same pieces in other colours are one question. */
  readonly seed?: number;
}

/** A real thing whose solid is plain: a brick, a dice, a fridge. */
export interface SolidObjectScene {
  readonly kind: 'g1-solid-object';
  readonly object: string;
}

/**
 * Things standing in their places round a mark. The layout says where `a`, `b` and `c` stand:
 * `side` left, right and on the mark; `above` on, under and left of it; `front` in front of,
 * behind and above a child or a car facing `direction` (1 to the right, -1 to the left, as the
 * child sees the screen); `between` left, middle and right in a row, with no mark.
 */
export interface WhereScene {
  readonly kind: 'g1-where';
  readonly layout: 'side' | 'above' | 'front' | 'between';
  /** The landmark, or the child or car faced; empty between three things. */
  readonly mark: string;
  readonly a: string;
  readonly b: string;
  readonly c: string;
  readonly direction?: number;
  /** Colour only, so the same things in other colours are one question. */
  readonly seed?: number;
}
