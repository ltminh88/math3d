// What every picture of grade-1 maths offers. A picture is an svg of the class `dialog-scene`, as
// all pictures of the game are: the sheets give that class its room in a level and in the practice
// box, on every size of screen. Its label names the things and never tells how many there are.
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { type CountableThingId, thingParam } from '../countable-things';
import { renderGrade1Prompt } from '../grade1-words';
import type { Grade1Scene } from './grade1-scenes';
import { CELL } from './thing-layout';

export interface Grade1Picture {
  readonly element: SVGSVGElement;
  /** Shows the picture as it stands after `done` answered steps. */
  after?(done: number): void;
  /** What a hint adds to the picture: 2 shows where to look, 3 how to go about it. */
  hint?(rung: number): void;
}

export type DrawGrade1Picture<S extends Grade1Scene> = (scene: S) => Grade1Picture;

/** The svg of a picture of one kind of thing, labelled with the thing's name alone. */
export function pictureRoot(
  width: number,
  height: number,
  thing: CountableThingId,
): SVGSVGElement {
  const element = sceneRoot(
    width,
    height,
    renderGrade1Prompt({ key: 'pictureOf', params: { thing: thingParam(thing) } }),
  );
  // Each thing is a button of its own, which a drawing of one piece would hide.
  element.setAttribute('role', 'group');
  return element;
}

/** The classes a hint puts on the picture: rung 2 where to look, rung 3 how to go about it. */
export function hintClasses(element: SVGSVGElement, rung: number): void {
  if (rung >= 2) element.classList.add('g1-hint-look');
  if (rung >= 3) element.classList.add('g1-hint-plan');
}

/**
 * The strip of drawing kept above the things for the recount button, so it never covers a thing
 * or its number. A tall picture (four rows) has no strip: there the button waits in the corner,
 * because the strip would shrink twenty things under the size a finger needs.
 */
export const recountStrip = (thingsHeight: number): number =>
  thingsHeight <= 3 * CELL ? 60 : 0;
