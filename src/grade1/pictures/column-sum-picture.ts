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

/** The part of the old drawing a two-digit sum fills; the rest of its 420 units is air. */
const SUM_VIEW = { x: 118, width: 184, height: 160 } as const;

interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}
interface Arrangement {
  readonly width: number;
  readonly height: number;
  readonly sum: Box;
  readonly bundles?: Box;
}
const ALONE: Arrangement = {
  width: SUM_VIEW.width,
  height: SUM_VIEW.height,
  sum: { x: 0, y: 0, width: SUM_VIEW.width, height: SUM_VIEW.height },
};
/** The bundles stand beside the sum in a wide room, under it in a room higher than wide. */
const BESIDE: Arrangement = {
  width: 851,
  height: 340,
  sum: { x: 0, y: 0, width: 391, height: 340 },
  bundles: { x: 391, y: 0, width: 460, height: 340 },
};
const UNDER: Arrangement = {
  width: 460,
  height: 590,
  sum: { x: 98, y: 0, width: 264, height: 230 },
  bundles: { x: 0, y: 250, width: 460, height: 340 },
};

function stand(drawing: SVGElement, box: Box): void {
  for (const side of ['x', 'y', 'width', 'height'] as const)
    drawing.setAttribute(side, String(box[side]));
}

export const drawColumnSum: DrawGrade1Picture<ColumnSumScene> = (scene) => {
  let arrangement = scene.bundles ? BESIDE : ALONE;
  const element = sceneRoot(
    arrangement.width,
    arrangement.height,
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
    // The digits' size hangs on this class, in the level and in the practice box alike.
    drawn.classList.add('dialog-scene--column-calc');
    drawn.setAttribute('viewBox', `${SUM_VIEW.x} 0 ${SUM_VIEW.width} ${SUM_VIEW.height}`);
    stand(drawn, arrangement.sum);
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
    bundles.element.setAttribute('aria-hidden', 'true');
    bundles.element.setAttribute('style', 'pointer-events:none');
    element.append(bundles.element);
    const arrange = (next: Arrangement): void => {
      arrangement = next;
      element.setAttribute('viewBox', `0 0 ${next.width} ${next.height}`);
      stand(holder.firstElementChild as SVGElement, next.sum);
      if (next.bundles) stand(bundles.element, next.bundles);
    };
    arrange(BESIDE);
    if (typeof ResizeObserver !== 'undefined')
      new ResizeObserver(([entry]) => {
        const room = entry?.contentRect;
        if (room?.width) arrange(room.height > room.width ? UNDER : BESIDE);
      }).observe(element);
  }
  return {
    element,
    after: drawColumn,
    hint: (rung) => hintClasses(element, rung),
  };
};
