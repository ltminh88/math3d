// A piece of the hundred chart: a few rows of the big table, one cell empty with a question
// mark. Numbers grow by one across a row and by ten down a column; the hint lights the row and
// the column of the empty cell, so a child can walk to it from a neighbour.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import { type DrawGrade1Picture, hintClasses } from './grade1-picture';
import type { HundredChartScene } from './grade1-scenes';
import './grade1-bundles.css';

const CELL = 104;

export const drawHundredChart: DrawGrade1Picture<HundredChartScene> = (scene) => {
  const width = scene.columns * CELL;
  const height = scene.rows * CELL;
  const element = sceneRoot(width, height, renderGrade1Prompt({ key: 'pictureOfChart' }));
  element.setAttribute('role', 'group');
  const blankRow = Math.floor(scene.blank / scene.columns);
  const blankColumn = scene.blank % scene.columns;
  const walk = svgEl('g', { class: 'g1-chart__walk', visibility: 'hidden' });
  walk.append(
    svgEl('rect', {
      x: 4,
      y: blankRow * CELL + 4,
      width: width - 8,
      height: CELL - 8,
      rx: 16,
      class: 'g1-chart__walk-band',
    }),
    svgEl('rect', {
      x: blankColumn * CELL + 4,
      y: 4,
      width: CELL - 8,
      height: height - 8,
      rx: 16,
      class: 'g1-chart__walk-band',
    }),
  );
  element.append(walk);
  for (let i = 0; i < scene.rows * scene.columns; i++) {
    const x = (i % scene.columns) * CELL;
    const y = Math.floor(i / scene.columns) * CELL;
    const blank = i === scene.blank;
    element.append(
      svgEl('rect', {
        x: x + 4,
        y: y + 4,
        width: CELL - 8,
        height: CELL - 8,
        rx: 16,
        class: blank ? 'g1-chart__cell g1-chart__cell--blank' : 'g1-chart__cell',
      }),
    );
    const text = svgEl('text', {
      x: x + CELL / 2,
      y: y + CELL / 2,
      class: blank ? 'g1-chart__number g1-chart__number--blank' : 'g1-chart__number',
    });
    text.textContent = blank
      ? '?'
      : String(scene.start + Math.floor(i / scene.columns) * 10 + (i % scene.columns));
    element.append(text);
  }
  return {
    element,
    hint: (rung) => {
      hintClasses(element, rung);
      if (rung >= 3) walk.setAttribute('visibility', 'visible');
    },
  };
};
