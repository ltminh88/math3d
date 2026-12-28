// What the pictures of grade-1 maths draw: plain data, one shape for each kind of picture. A new
// kind is a new member here and a renderer of the same name in grade1-picture-registry.ts. The
// `seed` of a picture only strews its things: two questions that differ by seed alone are one
// question, and nothing here may tell the answer in words.
import type { CountableThingId } from '../countable-things';
import type { LengthObject } from '../length-and-time/length-things';

/** Things to count, tapped one by one: in rows of five, or strewn about by `seed`. Up to twenty. */
export interface ThingsToCountScene {
  readonly kind: 'g1-things-to-count';
  readonly thing: CountableThingId;
  readonly count: number;
  readonly layout: 'rows' | 'strewn';
  readonly seed?: number;
}

/** A ten-frame: two rows of five cells, filled from the left, the top row first. `count` is 0–10. */
export interface TenFrameScene {
  readonly kind: 'g1-ten-frame';
  readonly thing: CountableThingId;
  readonly count: number;
}

/**
 * Two groups of one thing. `join`: the groups stand apart and come together. `apart`: they stand
 * apart and stay there, to be compared. `hidden`: the second group lies under a cloth marked
 * "?", and the cloth is always the same size, so its size tells nothing about how many lie
 * under it.
 */
export interface TwoGroupsScene {
  readonly kind: 'g1-two-groups';
  readonly thing: CountableThingId;
  readonly first: number;
  readonly second: number;
  readonly mode: 'join' | 'apart' | 'hidden';
  readonly seed?: number;
}

/** Things taken away: `taken` of the `count` leave, and their places stay as a faint trace. */
export interface TakeAwayScene {
  readonly kind: 'g1-take-away';
  readonly thing: CountableThingId;
  readonly count: number;
  readonly taken: number;
  readonly seed?: number;
}

/** Two rows to compare, thing under thing in columns. The lower row may be another thing. */
export interface TwoRowsScene {
  readonly kind: 'g1-two-rows';
  readonly thing: CountableThingId;
  readonly bottomThing?: CountableThingId;
  readonly top: number;
  readonly bottom: number;
  /** One row spread wider, so the longer row is not always the one with more. */
  readonly sparse?: 'top' | 'bottom';
}

/** Bundles of ten sticks and loose sticks: `tens` bundles, `ones` loose. Tapped bundle first. */
export interface BundlesScene {
  readonly kind: 'g1-bundles';
  readonly tens: number;
  readonly ones: number;
  /**
   * A second number beside the first: `join` stands apart to be added, `gone`
   * is the part taken away and stands faded. No column passes nine, so the
   * two together never draw more than nine bundles and nine loose sticks.
   */
  readonly second?: { readonly tens: number; readonly ones: number; readonly way: 'join' | 'gone' };
  /**
   * The loose sticks are the answer by themselves, so they count from one while the
   * bundles count 10, 20, 30: counting on from a bundle would lead past the answer.
   */
  readonly looseApart?: boolean;
}

/** A piece of the hundred chart: `rows` by `columns` cells from `start`, one cell `blank`. */
export interface HundredChartScene {
  readonly kind: 'g1-hundred-chart';
  readonly start: number;
  readonly rows: number;
  readonly columns: number;
  readonly blank: number;
}

/** One big number on a card, to be read aloud by the child; the label never says it. */
export interface NumberCardScene {
  readonly kind: 'g1-number-card';
  readonly n: number;
}

/** The seven days of a week in a row, Monday first. */
export interface WeekStripScene {
  readonly kind: 'g1-week-strip';
  /** The days the question names, 0 for Monday: the second hint rings them. */
  readonly named: readonly number[];
}

/** Two or three things lying level, their left ends in one line, to compare their lengths. */
export interface LengthsCompareScene {
  readonly kind: 'g1-lengths-compare';
  readonly objects: readonly LengthObject[];
}

/** One or two things lying on rulers of 15 centimetres, left ends at 0, to measure. */
export interface MeasureCmScene {
  readonly kind: 'g1-measure-cm';
  readonly objects: readonly LengthObject[];
}

/** A clock face on the full hour, 1 to 12. */
export interface ClockScene {
  readonly kind: 'g1-clock';
  readonly hour: number;
}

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

/** A column sum standing in columns, with both numbers' bundles beside it at the first tier. */
export interface ColumnSumScene {
  readonly kind: 'g1-column-sum';
  readonly op: '+' | '−';
  readonly top: number;
  readonly bottom: number;
  readonly bundles: boolean;
}

/**
 * A bar picture for a word problem: two parts joining into a whole (`join`, or
 * `take` with the part taken away), or two bars one over the other with their
 * left edges together (`compare`). The unknown part is labelled '?'; the
 * label for a screen reader never says the answer.
 */
export interface TwoPartBarScene {
  readonly kind: 'g1-two-part-bar';
  readonly mode: 'join' | 'take' | 'compare';
  readonly first: number;
  readonly second: number;
  readonly unknown: 'first' | 'second' | 'total' | 'difference';
}

export type Grade1Scene =
  | ThingsToCountScene
  | TenFrameScene
  | TwoGroupsScene
  | TakeAwayScene
  | TwoRowsScene
  | BundlesScene
  | HundredChartScene
  | NumberCardScene
  | WeekStripScene
  | LengthsCompareScene
  | MeasureCmScene
  | ClockScene
  | OneFlatShapeScene
  | ShapeObjectScene
  | ShapePictureScene
  | SolidObjectScene
  | WhereScene
  | ColumnSumScene
  | TwoPartBarScene;
export type Grade1SceneKind = Grade1Scene['kind'];
