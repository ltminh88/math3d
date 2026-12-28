// Two or three things lying level with their left ends on one clear line, so the child compares
// where their right ends stop. Same-kind things carry A, B, C beside that line, as their buttons
// name them. The second hint makes the line stand out; the third marks every right end alike.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import type { DrawGrade1Picture } from './grade1-picture';
import type { LengthsCompareScene } from './grade1-scenes';
import { drawLengthObject } from './length-object';
import './lengths-pictures.css';

/** Picture units a centimetre: one centimetre apart is over 12 px on the smallest screen. */
export const LENGTH_UNIT = 24;
export const LENGTH_LEFT = 40;
const WIDTH = LENGTH_LEFT + 15 * LENGTH_UNIT + 12;
const ROW = 66;

export const drawLengthsCompare: DrawGrade1Picture<LengthsCompareScene> = ({ objects }) => {
  const height = objects.length * ROW + 16;
  const element = sceneRoot(WIDTH, height, renderGrade1Prompt({ key: 'lenComparePicture' }));
  const sameKind = new Set(objects.map((o) => o.thing)).size < objects.length;
  element.append(
    svgEl('line', {
      x1: LENGTH_LEFT,
      y1: 8,
      x2: LENGTH_LEFT,
      y2: height - 8,
      class: 'g1-lengths__start',
    }),
  );
  objects.forEach((object, i) => {
    const middle = 8 + ROW * i + ROW / 2;
    if (sameKind) {
      const letter = svgEl('text', { x: 20, y: middle + 2, class: 'g1-lengths__letter' });
      letter.textContent = 'ABC'[i] as string;
      element.append(letter);
    }
    element.append(drawLengthObject(object, LENGTH_LEFT, middle, LENGTH_UNIT));
    element.append(
      svgEl('line', {
        x1: LENGTH_LEFT + object.length * LENGTH_UNIT,
        y1: middle - 27,
        x2: LENGTH_LEFT + object.length * LENGTH_UNIT,
        y2: middle + 27,
        class: 'g1-lengths__end',
      }),
    );
  });
  return {
    element,
    hint: (rung) => {
      if (rung >= 2) element.classList.add('g1-lengths--look');
      if (rung >= 3) element.classList.add('g1-lengths--plan');
    },
  };
};
