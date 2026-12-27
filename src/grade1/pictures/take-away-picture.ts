// Things taken away: the last ones of the picture leave, ringed on the second hint and gone to a
// faint trace on the third, or once a step is answered. Their places stay, so a child counts what
// is left against what was there. A thing already counted and then taken away gives its number
// back, and the rest are numbered again in the order they were touched.
import { countingThings } from './countable-thing';
import { type DrawGrade1Picture, hintClasses, pictureRoot } from './grade1-picture';
import type { TakeAwayScene } from './grade1-scenes';
import { gridSpots, strewnSpots } from './thing-layout';

export const drawTakeAway: DrawGrade1Picture<TakeAwayScene> = (scene) => {
  const laid =
    scene.seed === undefined
      ? gridSpots(scene.count)
      : strewnSpots(scene.count, scene.seed);
  const element = pictureRoot(laid.width, laid.height, scene.thing);
  const counting = countingThings(scene.thing, laid.spots);
  for (const one of counting.things) element.append(one.element);
  element.append(counting.recountButton(laid.width));
  const leaving = counting.things.slice(scene.count - scene.taken);
  const takeAway = (): void => {
    for (const one of leaving) one.retire();
  };
  return {
    element,
    after: (done) => {
      if (done >= 1) takeAway();
    },
    hint: (rung) => {
      hintClasses(element, rung);
      if (rung >= 2) for (const one of leaving) one.markLeaving();
      if (rung >= 3) takeAway();
    },
  };
};
