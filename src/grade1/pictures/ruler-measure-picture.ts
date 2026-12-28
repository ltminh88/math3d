// A thing lying on a ruler of 15 centimetres, its left end at 0 and its right end on a whole
// mark; two things get a ruler each. The ruler is the workshop's own drawing at this size, with
// centimetre marks only. No line joins the thing's end to its mark and no hint marks anything:
// reading the mark is the child's own work.
import { drawRulerBoard } from '../../levels/workshop/ruler-drawing';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import type { DrawGrade1Picture } from './grade1-picture';
import type { MeasureCmScene } from './grade1-scenes';
import { drawLengthObject } from './length-object';
import { LENGTH_UNIT } from './lengths-compare-picture';
import './lengths-pictures.css';

export const RULER_MAX_CM = 15;
export const RULER_ZERO_X = 32;
const WIDTH = 440;
const BLOCK = 116;
const BOARD_TOP = 64;

export const drawRulerMeasure: DrawGrade1Picture<MeasureCmScene> = ({ objects }) => {
  const height = objects.length * BLOCK + 8;
  const element = sceneRoot(WIDTH, height, renderGrade1Prompt({ key: 'lenMeasurePicture' }));
  element.classList.add(objects.length === 2 ? 'g1-measure--two' : 'g1-measure--one');
  objects.forEach((object, i) => {
    const top = i * BLOCK + BOARD_TOP;
    element.append(drawLengthObject(object, RULER_ZERO_X, top - 32, LENGTH_UNIT));
    element.append(
      ...drawRulerBoard({
        maxCm: RULER_MAX_CM,
        zeroX: RULER_ZERO_X,
        top,
        mmPx: LENGTH_UNIT / 10,
        boardX: 10,
        boardWidth: WIDTH - 20,
        boardHeight: 52,
        cmOnly: true,
        cmTick: 18,
        numberY: top + 39,
        numberWidth: 21,
        unitX: WIDTH - 22,
        classes: {
          board: 'g1-ruler__board',
          ticks: 'g1-ruler__ticks',
          number: 'g1-ruler__number',
          unit: 'g1-ruler__unit',
        },
      }),
    );
  });
  // No hint of its own: nothing here may point at the mark the answer needs.
  return { element };
};
