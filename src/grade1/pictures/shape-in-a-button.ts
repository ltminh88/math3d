// A flat shape drawn in an answer button, in place of its words: the child taps the shape
// itself. The button keeps the shape's name for a child who hears the page, and the done line
// writes it; the voice that reads the question does not read these buttons.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { formById } from '../shapes-and-place/flat-shape-forms';
import { drawFlatShape } from './flat-shape-drawing';

/** The face of a button that carries the drawing `form:colour`. */
export function shapeInAButton(drawing: string): SVGSVGElement {
  const [formId = '', colour = '0'] = drawing.split(':');
  const face = svgEl('svg', {
    viewBox: '-6 -6 132 132',
    class: 'g1-shape-face',
    'aria-hidden': 'true',
  });
  face.append(drawFlatShape(formById(formId), Number(colour)));
  return face;
}
