// Two rows to compare, thing under thing in columns, so a child sees which row reaches further.
// Each row counts from one, and the last hint joins every pair with a dotted line, leaving the
// things without a partner standing alone.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { thingName } from '../countable-things';
import { countingThings } from './countable-thing';
import { type DrawGrade1Picture, hintClasses, pictureRoot } from './grade1-picture';
import { grade1PictureWords } from './grade1-picture-strings';
import type { TwoRowsScene } from './grade1-scenes';
import { CELL, gridSpots } from './thing-layout';

export const drawTwoRows: DrawGrade1Picture<TwoRowsScene> = (scene) => {
  const columns = Math.max(3, scene.top, scene.bottom);
  const width = columns * CELL;
  const height = 2 * CELL;
  const element = pictureRoot(width, height, scene.thing);
  if (scene.bottomThing && scene.bottomThing !== scene.thing)
    element.setAttribute(
      'aria-label',
      grade1PictureWords('pictureOfTwo', {
        thing: thingName(scene.thing),
        other: thingName(scene.bottomThing),
      }),
    );
  const top = countingThings(
    scene.thing,
    gridSpots(scene.top, { perRow: columns, columns, left: true }).spots,
  );
  const bottom = countingThings(
    scene.bottomThing ?? scene.thing,
    gridSpots(scene.bottom, { perRow: columns, columns, left: true, y: CELL }).spots,
  );
  // The lower row recounts with the upper one: one button clears both rows.
  top.counter.linked.push(bottom.counter);
  for (const one of [...top.things, ...bottom.things]) element.append(one.element);
  element.append(top.recountButton(width));

  let joined = false;
  const joinPairs = (): void => {
    if (joined) return;
    joined = true;
    const pairs = Math.min(scene.top, scene.bottom);
    for (let column = 0; column < pairs; column++)
      element.append(
        svgEl('line', {
          x1: column * CELL + CELL / 2,
          y1: CELL - 14,
          x2: column * CELL + CELL / 2,
          y2: CELL + 14,
          class: 'g1-pair-line',
        }),
      );
  };
  return {
    element,
    hint: (rung) => {
      hintClasses(element, rung);
      if (rung >= 3) joinPairs();
    },
  };
};
