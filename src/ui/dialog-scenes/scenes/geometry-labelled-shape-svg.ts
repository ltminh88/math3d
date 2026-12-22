// A lettered figure (Math plan Phase 11): the polygon to scale, its diagonal or extra segment,
// a dot and a letter per vertex and per marked point. Positions come from the pure layout.
import type { ShapeFigure } from '../../../geometry/geo-scene-types';
import { LABELLED_SHAPE_SIZE, layoutLabelledShape } from '../../../geometry/labelled-shape-layout';
import { svgEl } from '../../../levels/workshop/workshop-shape-svg';
import { dsLabel, sceneRoot } from '../dialog-scene-svg';

export function renderLabelledShape(fig: ShapeFigure): SVGElement {
  const { width, height } = LABELLED_SHAPE_SIZE;
  const layout = layoutLabelledShape(fig);
  const svg = sceneRoot(width, height, 'Hình có các điểm');
  svg.append(
    svgEl('polygon', {
      points: layout.polygon.map((p) => p.join(',')).join(' '),
      class: 'ds-shape',
    }),
  );
  for (const [a, b] of layout.chords)
    svg.append(svgEl('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'ds-line' }));
  for (const [x, y] of layout.dots)
    svg.append(svgEl('circle', { cx: x, cy: y, r: 4, class: 'ds-point' }));
  for (const l of layout.labels) svg.append(dsLabel(l.x, l.y, l.text, 'middle', 'ds-label--halo'));
  return svg;
}
