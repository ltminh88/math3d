// Column-calc scene renderer (boost, Phase 2A): the column layout — operands
// right-aligned by place, the op sign, the rule, the result row. The result row
// shows '?' for columns not yet filled, the confirmed digits once the child
// answers them, or the buggy row for find-error. The focus column is a gold
// rect behind the whole column. Regroup marks above the next column ('1' for a
// carry, '−1' for a borrow, as that column's question reads "8 − 1 − 5") draw
// only for entries in `carries` — the scene never pre-draws them. No tappable
// SVG elements: answers come from the number pad / verdict buttons, which are
// >= 44px kit controls.

import type { ColumnCalcScene } from '../../../arithmetic/column-calc-scene-types';
import { svgEl } from '../../../levels/workshop/workshop-shape-svg';
import type { DialogSceneRenderer } from '../dialog-scene-registry';
import { dsLabel, sceneRoot } from '../dialog-scene-svg';

const WIDTH = 420;
// The rows stand one line of digits apart: on a phone held sideways the picture's height
// decides how large its digits come out.
const HEIGHT = 160;
const PITCH = 64;
const CARRY_Y = 24;
const TOP_Y = 56;
const BOTTOM_Y = 94;
const RULE_Y = 113;
const RESULT_Y = 136;

const digitAt = (value: number, col: number): number => Math.floor(value / 10 ** col) % 10;
const digitCount = (value: number): number => String(value).length;

function fromDigits(digits: readonly number[]): number {
  return digits.reduce((total, d, i) => total + d * 10 ** i, 0);
}

/** A digit of the sum, larger than a picture's labels: reading it is the task. */
function sumDigit(x: number, y: number, text: string, size = 'ds-digit'): SVGTextElement {
  const label = dsLabel(x, y, text);
  label.classList.add(size);
  return label;
}

function renderColumnCalc(scene: ColumnCalcScene): SVGElement {
  const result = scene.op === '+' ? scene.top + scene.bottom : scene.top - scene.bottom;
  const n = Math.max(
    digitCount(scene.top),
    digitCount(scene.bottom),
    digitCount(result),
    scene.buggy === undefined ? 0 : digitCount(fromDigits(scene.buggy)),
  );
  // The pitch shrinks so the block always fits the 420-wide viewBox: a
  // six-digit result (find-error T3, up to 100 000) at PITCH 64 would be
  // 6×64+56 = 440 wide and overflow (R119.5). Five columns and fewer keep 64.
  const pitch = Math.min(PITCH, Math.floor((WIDTH - 56) / n));
  const blockW = n * pitch + 56;
  const x0 = (WIDTH - blockW) / 2;
  const opX = x0 + 20;
  const colCenter = (col: number): number => x0 + 56 + (n - 1 - col) * pitch + pitch / 2;
  // A hidden digit (missing-digit-column) shows as '?' in its place.
  const isHidden = (row: 'top' | 'bottom' | 'result', col: number): boolean =>
    scene.hidden?.some((h) => h.row === row && h.col === col) ?? false;
  // The label must not leak a hidden digit (R244): show '?' for it, as drawn.
  const displayOf = (value: number, row: 'top' | 'bottom'): string =>
    String(value)
      .split('')
      .map((d, i, ds) => (isHidden(row, ds.length - 1 - i) ? '?' : d))
      .join('');
  const svg = sceneRoot(
    WIDTH,
    HEIGHT,
    `Đặt tính: ${displayOf(scene.top, 'top')} ${scene.op} ${displayOf(scene.bottom, 'bottom')}`,
  );

  // Focus column: a gold rect behind the whole column.
  if (scene.focusCol !== null) {
    svg.append(
      svgEl('rect', {
        x: colCenter(scene.focusCol) - pitch / 2 + 4,
        y: 7,
        width: pitch - 8,
        height: 148,
        rx: 8,
        class: 'ds-shape ds-highlight',
      }),
    );
  }

  // Regroup marks above the NEXT column, one for each confirmed carry or borrow.
  for (let col = 0; col < scene.carries.length; col++) {
    if (scene.carries[col] !== 1 || col + 1 >= n) continue;
    const mark = scene.op === '+' ? '1' : '−1';
    svg.append(sumDigit(colCenter(col + 1), CARRY_Y, mark, 'ds-digit ds-digit--mark'));
  }

  // Operands, left-to-right in DOM order (most significant first). A hidden
  // digit (missing-digit-column) shows as '?' in its place.
  for (let col = n - 1; col >= 0; col--) {
    if (col < digitCount(scene.top)) {
      svg.append(
        sumDigit(
          colCenter(col),
          TOP_Y,
          isHidden('top', col) ? '?' : String(digitAt(scene.top, col)),
        ),
      );
    }
    if (col < digitCount(scene.bottom)) {
      svg.append(
        sumDigit(
          colCenter(col),
          BOTTOM_Y,
          isHidden('bottom', col) ? '?' : String(digitAt(scene.bottom, col)),
        ),
      );
    }
  }
  svg.append(sumDigit(opX, BOTTOM_Y, scene.op));

  svg.append(
    svgEl('line', {
      x1: x0 + 8,
      y1: RULE_Y,
      x2: x0 + blockW - 8,
      y2: RULE_Y,
      class: 'ds-line',
    }),
  );

  // Result row: the buggy digits for find-error, the confirmed digits, '?'
  // for unfilled columns, and '?' for hidden digits (missing-digit-column).
  // A missing-digit scene shows the given result: a column past the
  // result's length has no digit at all, so it renders nothing there —
  // the plain column form keeps its '?' (that column is a real step whose
  // answer is 0). Without this, a 3-digit result under 4-digit operands
  // drew a phantom '?' in the leading column (R244 e2e: 3 '?' not 2).
  // Once the sum is finished those zeros go: on paper it reads 634, not 0634.
  const finished = scene.focusCol === null;
  for (let col = n - 1; col >= 0; col--) {
    if (
      scene.buggy === undefined &&
      (scene.hidden !== undefined || finished) &&
      col >= digitCount(result)
    ) {
      continue;
    }
    const text =
      scene.buggy !== undefined
        ? col < scene.buggy.length
          ? String(scene.buggy[col])
          : ''
        : isHidden('result', col)
          ? '?'
          : scene.filled[col] !== undefined
            ? String(scene.filled[col])
            : '?';
    if (text !== '') svg.append(sumDigit(colCenter(col), RESULT_Y, text));
  }
  return svg;
}

export const sceneRenderer: DialogSceneRenderer = {
  kinds: ['column-calc'],
  render(scene) {
    return renderColumnCalc(scene as ColumnCalcScene);
  },
};
