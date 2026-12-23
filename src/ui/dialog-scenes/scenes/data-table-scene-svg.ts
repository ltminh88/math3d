// Data table picture (phase 17): the grid itself — translated headers (i:/l: refs
// resolved through renderDataPrompt, n: refs shown as the number), row labels, and
// '?' in the hidden cell. A times-table slice (numbers on both edges) shows '×' in
// its top-left corner and reads as "Bảng nhân".

import type { DataTableScene } from '../../../data/data-scene-types';
import { renderDataPrompt } from '../../../data/data-strings';
import { svgEl } from '../../../levels/workshop/workshop-shape-svg';
import type { DialogSceneRenderer } from '../dialog-scene-registry';
import { dsLabel, sceneRoot } from '../dialog-scene-svg';

/** The label text of a table header ref ('i:dog' -> 'con chó', 'l:group_1' -> 'Tổ 1',
 *  'n:7' -> '7' for the times-table slice). */
export function headerText(hRef: string): string {
  if (hRef.startsWith('n:')) return hRef.slice(2);
  return hRef.startsWith('i:')
    ? renderDataPrompt({ key: `item_${hRef.slice(2)}` })
    : renderDataPrompt({ key: hRef.slice(2) });
}

const COL_W = 84;
const ROW_H = 40;
const LABEL_W = 84;
/** The longest label that fits one line of a cell; "Tuần trước" and "Whole class" do not. */
const LINE_CHARS = 9;
const LINE_H = 16;

const isNumberRef = (hRef: string): boolean => hRef.startsWith('n:');

/** The label, cut in two where its longer line is shortest when it does not fit the cell. */
function labelLines(text: string): readonly string[] {
  if (text.length <= LINE_CHARS) return [text];
  const cuts = [...text.matchAll(/ /g)].map(({ index }) => index);
  const longerLine = (cut: number): number => Math.max(cut, text.length - cut - 1);
  const best = cuts.reduce((a, b) => (longerLine(b) < longerLine(a) ? b : a), text.length);
  return [text.slice(0, best), text.slice(best + 1)].filter((line) => line !== '');
}

/** A header or row label centred on (x, y), on one or two lines. */
function cellLabel(x: number, y: number, text: string): SVGElement[] {
  const lines = labelLines(text);
  const top = y - ((lines.length - 1) * LINE_H) / 2;
  return lines.map((line, i) =>
    dsLabel(
      x,
      top + i * LINE_H,
      line,
      'middle',
      lines.length > 1 ? (i === 0 ? 'ds-table-line--top' : 'ds-table-line--bottom') : '',
    ),
  );
}

function renderTable(scene: DataTableScene): SVGElement {
  const cols = scene.headers.length;
  const hasLabels = scene.rowLabels !== undefined;
  const labelW = hasLabels ? LABEL_W : 0;
  const width = labelW + cols * COL_W;
  const height = (scene.rows.length + 1) * ROW_H;
  const timesTable =
    hasLabels &&
    scene.headers.every(isNumberRef) &&
    (scene.rowLabels as readonly string[]).every(isNumberRef);
  const svg = sceneRoot(width, height, timesTable ? 'Bảng nhân' : 'Bảng số liệu');
  if (timesTable)
    svg.append(
      svgEl('rect', { x: 0, y: 0, width: LABEL_W - 2, height: ROW_H - 2, class: 'ds-table-head' }),
      dsLabel(LABEL_W / 2, ROW_H / 2, '×'),
    );
  scene.headers.forEach((h, c) => {
    const x = labelW + c * COL_W;
    svg.append(
      svgEl('rect', { x, y: 0, width: COL_W - 2, height: ROW_H - 2, class: 'ds-table-head' }),
      ...cellLabel(x + COL_W / 2, ROW_H / 2, headerText(h)),
    );
  });
  scene.rows.forEach((row, r) => {
    const y = (r + 1) * ROW_H;
    if (hasLabels) {
      const label = (scene.rowLabels as readonly string[])[r] as string;
      svg.append(
        svgEl('rect', { x: 0, y, width: LABEL_W - 2, height: ROW_H - 2, class: 'ds-table-head' }),
        ...cellLabel(LABEL_W / 2, y + ROW_H / 2, headerText(label)),
      );
    }
    row.forEach((cell, c) => {
      const x = labelW + c * COL_W;
      svg.append(
        svgEl('rect', { x, y, width: COL_W - 2, height: ROW_H - 2, class: 'ds-table-cell' }),
        dsLabel(x + COL_W / 2, y + ROW_H / 2, cell === null ? '?' : String(cell)),
      );
    });
  });
  return svg;
}

export const sceneRenderer: DialogSceneRenderer = {
  kinds: ['data-table'],
  render(scene) {
    return renderTable(scene as DataTableScene);
  },
};
