// The ink every place thing and mark is drawn with: a filled body edged in ink, a detail
// line, a filled shape of its own colour, and a drawing set down so it rests on the ground
// of its box instead of floating over it.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';

export const body = (
  tag: 'circle' | 'rect' | 'polygon' | 'ellipse',
  attrs: Record<string, string | number>,
) => svgEl(tag, { ...attrs, class: 'g1-flat-shape__body' });

export const detail = (d: string) => svgEl('path', { d, class: 'g1-shape-object__detail' });

export const filled = (d: string, fill: string) =>
  svgEl('path', { d, fill, class: 'g1-flat-shape__body' });

export function group(...children: SVGElement[]): SVGGElement {
  const element = svgEl('g', {});
  element.append(...children);
  return element;
}

/** A drawing set down in its box so its lowest point, half the ink included, rests on 120. */
export const lowered = (dy: number, drawing: SVGGElement): SVGGElement => {
  const element = group(drawing);
  element.setAttribute('transform', `translate(0 ${dy})`);
  return element;
};
