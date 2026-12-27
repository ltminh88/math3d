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

export type Grade1Scene = ThingsToCountScene;
export type Grade1SceneKind = Grade1Scene['kind'];
