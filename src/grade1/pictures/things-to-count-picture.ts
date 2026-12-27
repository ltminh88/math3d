// Things to count, in rows of five or strewn about. A tap lights a thing up and gives it its
// number, so a child counts with a finger as on a table; the recount button clears the numbers.
import { countingThings } from './countable-thing';
import {
  type DrawGrade1Picture,
  hintClasses,
  pictureRoot,
  recountStrip,
} from './grade1-picture';
import type { ThingsToCountScene } from './grade1-scenes';
import { CELL, gridSpots, PER_ROW, strewnSpots } from './thing-layout';

export const drawThingsToCount: DrawGrade1Picture<ThingsToCountScene> = (scene) => {
  const strip = recountStrip(Math.ceil(scene.count / PER_ROW) * CELL);
  const laid =
    scene.layout === 'strewn'
      ? strewnSpots(scene.count, scene.seed ?? 1, { y: strip })
      : gridSpots(scene.count, { y: strip });
  const element = pictureRoot(laid.width, laid.height + strip, scene.thing);
  const counting = countingThings(scene.thing, laid.spots);
  for (const one of counting.things) element.append(one.element);
  element.append(counting.recountButton(laid.width));
  return { element, hint: (rung) => hintClasses(element, rung) };
};
