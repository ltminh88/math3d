// What every picture of grade-1 maths offers. A picture is an svg of the class `dialog-scene`, as
// all pictures of the game are: the sheets give that class its room in a level and in the practice
// box, on every size of screen. Its label names the things and never tells how many there are.
import type { Grade1Scene } from './grade1-scenes';

export interface Grade1Picture {
  readonly element: SVGSVGElement;
  /** Shows the picture as it stands after `done` answered steps. */
  after?(done: number): void;
  /** What a hint adds to the picture: 2 shows where to look, 3 how to go about it. */
  hint?(rung: number): void;
}

export type DrawGrade1Picture<S extends Grade1Scene> = (scene: S) => Grade1Picture;
