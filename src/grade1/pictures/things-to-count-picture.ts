// Things to count, five in a row. A tap lights a thing up and gives it its number, so a child counts
// with a finger as on a table; a thing already counted keeps its number. The taps earn nothing: the
// answer is still given below the picture.

import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { COUNTABLE_THINGS, thingParam } from '../countable-things';
import { renderGrade1Prompt } from '../grade1-words';
import type { DrawGrade1Picture } from './grade1-picture';
import type { ThingsToCountScene } from './grade1-scenes';
import './things-to-count-picture.css';

const PER_ROW = 5;
/** One thing with the air around it, in units of the drawing. */
const CELL = 72;
const BADGE = 13;

export const drawThingsToCount: DrawGrade1Picture<ThingsToCountScene> = ({ thing, count }) => {
  const params = { thing: thingParam(thing) };
  const rows = Math.ceil(count / PER_ROW);
  const element = sceneRoot(
    PER_ROW * CELL,
    rows * CELL,
    renderGrade1Prompt({ key: 'pictureOf', params }),
  );
  // Each thing is a button of its own, which a drawing of one piece would hide.
  element.setAttribute('role', 'group');
  let counted = 0;
  for (let i = 0; i < count; i++) {
    const inRow = Math.min(PER_ROW, count - Math.floor(i / PER_ROW) * PER_ROW);
    const left = ((PER_ROW - inRow) * CELL) / 2;
    const x = left + (i % PER_ROW) * CELL + CELL / 2;
    const y = Math.floor(i / PER_ROW) * CELL + CELL / 2;
    const one = svgEl('g', {
      class: 'g1-thing',
      role: 'button',
      tabindex: 0,
      'aria-label': renderGrade1Prompt({ key: 'oneThing', params }),
      'aria-pressed': 'false',
    });
    const number = svgEl('text', { x: x + CELL / 2 - BADGE - 2, y: y - CELL / 2 + BADGE + 2 });
    number.setAttribute('class', 'g1-thing__number');
    one.append(
      svgEl('rect', {
        x: x - CELL / 2 + 4,
        y: y - CELL / 2 + 4,
        width: CELL - 8,
        height: CELL - 8,
        rx: 14,
        class: 'g1-thing__ground',
      }),
      svgEl('text', { x, y, class: 'g1-thing__picture' }, COUNTABLE_THINGS[thing].picture),
      number,
    );
    const countIt = (): void => {
      if (one.getAttribute('aria-pressed') === 'true') return;
      counted += 1;
      one.setAttribute('aria-pressed', 'true');
      number.textContent = String(counted);
    };
    one.addEventListener('click', countIt);
    one.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      // The level would take the key as an answer, and the page would scroll.
      event.preventDefault();
      event.stopPropagation();
      countIt();
    });
    element.append(one);
  }
  return { element };
};
