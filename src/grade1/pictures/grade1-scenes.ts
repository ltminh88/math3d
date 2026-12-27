// What the pictures of grade-1 maths draw: plain data, one shape for each kind of picture. A new
// kind is a new member here and a renderer of the same name in grade1-picture-registry.ts.
import type { CountableThingId } from '../countable-things';

/** Things to count, tapped one by one. */
export interface ThingsToCountScene {
  readonly kind: 'g1-things-to-count';
  readonly thing: CountableThingId;
  readonly count: number;
  /** In rows of five, or strewn about; `seed` places the strewn ones. */
  readonly layout: 'rows' | 'strewn';
  readonly seed?: number;
}

/** The seven days of a week in a row, Monday first. */
export interface WeekStripScene {
  readonly kind: 'g1-week-strip';
  /** The days the question names, 0 for Monday: the second hint rings them. */
  readonly named: readonly number[];
}

/** A clock face on the full hour, 1 to 12. */
export interface ClockScene {
  readonly kind: 'g1-clock';
  readonly hour: number;
}

export type Grade1Scene = ThingsToCountScene | WeekStripScene | ClockScene;
export type Grade1SceneKind = Grade1Scene['kind'];
