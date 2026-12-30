// A shape drawn in an answer button, in place of its words: the child taps the shape itself.
// The button keeps the shape's name for a child who hears the page, and the done line writes
// it; the voice that reads the question does not read these buttons. A flat shape carries its
// colour in its drawing (`triangle-3:1`); a solid or a real thing takes the colour of its place
// among the buttons, so colour alone never tells two questions apart.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { formById } from '../shapes-and-place/flat-shape-forms';
import { SOLID_FORMS } from '../shapes-and-place/solid-forms';
import { drawFlatShape } from './flat-shape-drawing';
import { drawSolid } from './solid-drawing';
import { drawSolidThing } from './solid-things-drawing';
import { graphemes, wordPictureAt } from './word-picture-picture';

/** The face of a button that carries `drawing`, the `place`-th button of its row. */
export function shapeInAButton(drawing: string, place = 0): SVGSVGElement {
  if (drawing.startsWith('picture:')) {
    const picture = drawing.slice('picture:'.length);
    // Two pictures of a scene stand apart, each drawn on its own: `picture:A|B`, where a
    // part is one emoji or `svg:<name>`. One part is the face it always was.
    const parts = picture.split('|');
    if (parts.length > 1) {
      const face = svgEl('svg', {
        viewBox: '-6 -6 232 132',
        class: 'g1-shape-face g1-shape-face--two',
        'aria-hidden': 'true',
      });
      parts.forEach((part, at) => {
        face.append(wordPictureAt(part, 55 + at * 110, 60, 110));
      });
      return face;
    }
    // Two things of one word side by side get a wide face, each as large as a thing alone.
    const two = graphemes(picture).length > 1;
    const face = svgEl('svg', {
      viewBox: two ? '-6 -6 232 132' : '-6 -6 132 132',
      class: two ? 'g1-shape-face g1-shape-face--two' : 'g1-shape-face',
      'aria-hidden': 'true',
    });
    face.append(wordPictureAt(picture, two ? 110 : 60, 60, two ? 220 : 110));
    return face;
  }
  const [formId = '', colour] = drawing.split(':');
  const face = svgEl('svg', {
    viewBox: '-6 -6 132 132',
    class: 'g1-shape-face',
    'aria-hidden': 'true',
  });
  const solid = SOLID_FORMS.find((one) => one.id === formId);
  if (formId.startsWith('object-')) face.append(drawSolidThing(formId.slice('object-'.length)));
  else if (solid) face.append(drawSolid(solid, place * 2 + 1));
  else face.append(drawFlatShape(formById(formId), Number(colour ?? 0)));
  return face;
}
