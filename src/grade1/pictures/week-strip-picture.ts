// The seven days of a week in a row, Monday first as on the school's calendar, each by its short
// name. The second hint rings the days the question names; the way from there is the child's own.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import type { DrawGrade1Picture } from './grade1-picture';
import type { WeekStripScene } from './grade1-scenes';
import './week-strip-picture.css';

const DAYS = 7;
const WIDE = 100;
/** Higher than wide, as a leaf of a calendar: seven in a row stay large enough on a phone. */
const HIGH = 130;

export const drawWeekStrip: DrawGrade1Picture<WeekStripScene> = ({ named }) => {
  const element = sceneRoot(DAYS * WIDE, HIGH, renderGrade1Prompt({ key: 'weekStrip' }));
  const boxes = Array.from({ length: DAYS }, (_, place) => {
    const box = svgEl('g', { class: 'g1-day' });
    const name = svgEl('text', {
      x: place * WIDE + WIDE / 2,
      y: HIGH / 2 + 2,
      class: 'g1-day__name',
    });
    name.textContent = renderGrade1Prompt({ key: `shortDay${place}` });
    name.style.fontSize = `${name.textContent.length > 2 ? 33 : 44}px`;
    box.append(
      // One strip, not seven buttons: the days share their edges, with no gap and no rounded
      // corner of their own, so nothing here looks like a thing to tap.
      svgEl('rect', {
        x: place * WIDE,
        y: 0,
        width: WIDE,
        height: HIGH,
        class: 'g1-day__box',
      }),
      name,
    );
    element.append(box);
    return box;
  });
  return {
    element,
    hint: (rung) => {
      if (rung < 2) return;
      for (const place of named) boxes[place]?.classList.add('g1-day--named');
    },
  };
};
