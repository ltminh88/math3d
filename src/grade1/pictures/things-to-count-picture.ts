// Things to count, in rows or strewn about. A tap lights a thing up and gives it its
// number, so a child counts with a finger as on a table; the recount button clears the numbers.
import { countingThings } from './countable-thing';
import { type DrawGrade1Picture, hintClasses, pictureRoot, recountStrip } from './grade1-picture';
import type { ThingsToCountScene } from './grade1-scenes';
import { countingShape, gridSpots, strewnSpots } from './thing-layout';

export const drawThingsToCount: DrawGrade1Picture<ThingsToCountScene> = (scene) => {
  const shape = countingShape(scene.count);
  const bare =
    scene.layout === 'strewn'
      ? strewnSpots(scene.count, scene.seed ?? 1, shape)
      : gridSpots(scene.count, shape);
  // The strip is measured on the picture as laid: strewn things stand wider and lower than
  // rows of the same count, and the button must never lie over a thing.
  const strip = recountStrip(bare.height);
  const laid = {
    ...bare,
    spots: bare.spots.map((spot) => ({ ...spot, y: spot.y + strip })),
  };
  const element = pictureRoot(laid.width, laid.height + strip, scene.thing);
  const counting = countingThings(scene.thing, laid.spots);
  for (const one of counting.things) element.append(one.element);
  element.append(
    counting.numbers,
    counting.recountButton(laid.width, strip > 0, laid.height + strip),
  );
  return { element, hint: (rung) => hintClasses(element, rung) };
};
