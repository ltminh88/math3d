// Things to count, in rows of five or strewn about. A tap lights a thing up and gives it its
// number, so a child counts with a finger as on a table; the recount button clears the numbers.
import { countingThings } from './countable-thing';
import { type DrawGrade1Picture, hintClasses, pictureRoot } from './grade1-picture';
import type { ThingsToCountScene } from './grade1-scenes';
import { gridSpots, strewnSpots } from './thing-layout';

export const drawThingsToCount: DrawGrade1Picture<ThingsToCountScene> = (scene) => {
  const laid =
    scene.layout === 'strewn'
      ? strewnSpots(scene.count, scene.seed ?? 1)
      : gridSpots(scene.count);
  const element = pictureRoot(laid.width, laid.height, scene.thing);
  const counting = countingThings(scene.thing, laid.spots);
  for (const one of counting.things) element.append(one.element);
  element.append(counting.recountButton(laid.width));
  return { element, hint: (rung) => hintClasses(element, rung) };
};
