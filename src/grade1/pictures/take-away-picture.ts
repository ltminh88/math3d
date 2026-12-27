// Things taken away: the last ones of the picture leave, ringed from the start and gone to a
// faint trace on the third, or once a step is answered. Their places stay, so a child counts what
// is left against what was there. A thing already counted and then taken away gives its number
// back, and the rest are numbered again in the order they were touched.
import { countingThings } from './countable-thing';
import { type DrawGrade1Picture, hintClasses, pictureRoot, recountStrip } from './grade1-picture';
import type { TakeAwayScene } from './grade1-scenes';
import { countingShape, gridSpots, strewnSpots } from './thing-layout';

export const drawTakeAway: DrawGrade1Picture<TakeAwayScene> = (scene) => {
  const shape = countingShape(scene.count);
  const bare =
    scene.seed === undefined
      ? gridSpots(scene.count, shape)
      : strewnSpots(scene.count, scene.seed, shape);
  const strip = recountStrip(bare.height);
  const laid = { ...bare, spots: bare.spots.map((spot) => ({ ...spot, y: spot.y + strip })) };
  const element = pictureRoot(laid.width, laid.height + strip, scene.thing);
  const counting = countingThings(scene.thing, laid.spots);
  for (const one of counting.things) element.append(one.element);
  element.append(
    counting.numbers,
    counting.recountButton(laid.width, strip > 0, laid.height + strip),
  );
  const leaving = counting.things.slice(scene.count - scene.taken);
  // The story already says these leave, so they stand marked from the first moment.
  for (const one of leaving) one.markLeaving();
  let cleared = false;
  const takeAway = (byHint: boolean): void => {
    // Only the first hint that takes them away clears the counts; a later rung must not
    // wipe the numbers the child has just counted again.
    for (const one of leaving) one.retire(byHint && !cleared);
    if (byHint) cleared = true;
  };
  return {
    element,
    after: (done) => {
      if (done >= 1) takeAway(false);
    },
    hint: (rung) => {
      hintClasses(element, rung);
      if (rung >= 3) takeAway(true);
    },
  };
};
