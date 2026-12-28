// A clock face on the full hour. Both hands end below the numbers, so the long one, which always
// points straight up here, never covers the 12. The second hint makes the short hand stand out.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import type { DrawGrade1Picture } from './grade1-picture';
import type { ClockScene } from './grade1-scenes';
import './clock-on-the-hour-picture.css';

const MIDDLE = 150;
const NUMBERS_AT = 114;
const SHORT_HAND = 58;
const LONG_HAND = 86;

/** A point `far` from the middle, towards the number `hour`. */
const towards = (hour: number, far: number) => ({
  x: MIDDLE + far * Math.sin((hour * Math.PI) / 6),
  y: MIDDLE - far * Math.cos((hour * Math.PI) / 6),
});

export const drawClockOnTheHour: DrawGrade1Picture<ClockScene> = ({ hour }) => {
  const element = sceneRoot(2 * MIDDLE, 2 * MIDDLE, renderGrade1Prompt({ key: 'clockFace' }));
  element.append(svgEl('circle', { cx: MIDDLE, cy: MIDDLE, r: 142, class: 'g1-clock__face' }));
  for (let at = 1; at <= 12; at++) {
    const { x, y } = towards(at, NUMBERS_AT);
    const number = svgEl('text', { x, y: y + 2, class: 'g1-clock__number' });
    number.textContent = String(at);
    element.append(number);
  }
  const hand = (to: number, length: number, name: string): SVGElement => {
    const { x, y } = towards(to, length);
    return svgEl('line', { x1: MIDDLE, y1: MIDDLE, x2: x, y2: y, class: `g1-clock__hand ${name}` });
  };
  element.append(
    hand(12, LONG_HAND, 'g1-clock__hand--long'),
    hand(hour, SHORT_HAND, 'g1-clock__hand--short'),
    svgEl('circle', { cx: MIDDLE, cy: MIDDLE, r: 9, class: 'g1-clock__pin' }),
  );
  return {
    element,
    hint: (rung) => {
      if (rung >= 2) element.classList.add('g1-clock--look');
    },
  };
};
