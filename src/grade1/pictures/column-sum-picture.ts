// A column sum for grade 1: the old column picture standing in its columns,
// redrawn as each digit is typed so it stands under the rule, and at the
// first tier both numbers' bundles and loose sticks beside it, only to look
// at. The scene kind is grade 1's own, so no other level's picture slips in.
import type { ColumnCalcScene } from '../../arithmetic/column-calc-scene-types';
import { columnSceneAfter } from '../../arithmetic/column-scene-progress';
import type { ReasoningStep } from '../../reasoning/reasoning-types';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { sceneRenderer } from '../../ui/dialog-scenes/scenes/column-calc-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import { drawBundlesTwoGroups } from './bundles-two-groups';
import { type DrawGrade1Picture, hintClasses } from './grade1-picture';
import type { ColumnSumScene } from './grade1-scenes';

const COLUMN_W = 420;
const COLUMN_H = 160;
const BUNDLES_W = 460;
const HEIGHT = 340;

export const drawColumnSum: DrawGrade1Picture<ColumnSumScene> = (scene) => {
  const width = scene.bundles ? COLUMN_W + BUNDLES_W : COLUMN_W;
  const element = sceneRoot(
    width,
    scene.bundles ? HEIGHT : COLUMN_H,
    renderGrade1Prompt({ key: 'pictureOfColumnSum' }),
  );
  element.setAttribute('role', 'group');
  const column: ColumnCalcScene = {
    kind: 'column-calc',
    op: scene.op,
    top: scene.top,
    bottom: scene.bottom,
    filled: [],
    carries: [],
    focusCol: 0,
  };
  const result = scene.op === '+' ? scene.top + scene.bottom : scene.top - scene.bottom;
  const steps: ReasoningStep[] = [
    { kind: 'number', prompt: { key: 'resultOnes' }, answer: result % 10 },
    { kind: 'number', prompt: { key: 'resultTens' }, answer: Math.floor(result / 10) },
  ];
  const holder = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  holder.setAttribute('class', 'g1-column-sum__column');
  element.append(holder);
  const drawColumn = (done: number): void => {
    const drawn = sceneRenderer.render(columnSceneAfter(column, steps, done));
    drawn.setAttribute('x', '0');
    drawn.setAttribute('y', scene.bundles ? String((HEIGHT - COLUMN_H * 1.6) / 2) : '0');
    drawn.setAttribute('width', String(COLUMN_W));
    drawn.setAttribute('height', String(scene.bundles ? COLUMN_H * 1.6 : COLUMN_H));
    holder.replaceChildren(drawn);
  };
  drawColumn(0);
  if (scene.bundles) {
    const bundles = drawBundlesTwoGroups({
      kind: 'g1-bundles',
      tens: Math.floor(scene.top / 10),
      ones: scene.top % 10,
      second: {
        tens: Math.floor(scene.bottom / 10),
        ones: scene.bottom % 10,
        way: scene.op === '+' ? 'join' : 'gone',
      },
    });
    bundles.element.setAttribute('x', String(COLUMN_W));
    bundles.element.setAttribute('y', '0');
    bundles.element.setAttribute('width', String(BUNDLES_W));
    bundles.element.setAttribute('height', String(HEIGHT));
    bundles.element.setAttribute('aria-hidden', 'true');
    bundles.element.setAttribute('style', 'pointer-events:none');
    element.append(bundles.element);
  }
  return {
    element,
    after: drawColumn,
    hint: (rung) => hintClasses(element, rung),
  };
};
