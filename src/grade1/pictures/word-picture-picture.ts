// The picture of a Vietnamese word: one picture, or two side by side (who, and what).
// A picture is an emoji, or `svg:<name>` for a self-drawn one. The label says only
// "Tranh", never the name of the thing, so hearing the page cannot give the word away.
import { LOOK_SVG_PICTURES } from '../../english/content/look/look-svg-pictures';
import { SVG_PICTURES } from '../../english/content/svg-pictures';
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { VIET_DRAWN_PICTURES } from '../../viet1/viet-drawn-pictures';
import type { DrawGrade1Picture } from './grade1-picture';
import type { WordPictureScene } from './grade1-scenes';

/** One picture standing in a box of `size` at `x, y` (its middle). */
export function wordPictureAt(picture: string, x: number, y: number, size: number): SVGElement {
  if (picture.startsWith('svg:')) {
    const name = picture.slice('svg:'.length);
    const href = VIET_DRAWN_PICTURES[name] ?? LOOK_SVG_PICTURES[name] ?? SVG_PICTURES[name] ?? '';
    return svgEl('image', { x: x - size / 2, y: y - size / 2, width: size, height: size, href });
  }
  const text = svgEl('text', {
    x,
    y,
    class: 'g1-word-picture__thing',
    'font-size': size,
    'text-anchor': 'middle',
    'dominant-baseline': 'central',
  });
  text.textContent = picture;
  return text;
}

export const drawWordPicture: DrawGrade1Picture<WordPictureScene> = (scene) => {
  const width = 320;
  const height = 240;
  const element = sceneRoot(width, height, 'Tranh');
  element.setAttribute('role', 'img');
  const count = Math.max(1, scene.pictures.length);
  scene.pictures.forEach((picture, at) => {
    element.append(wordPictureAt(picture, ((at + 0.5) * width) / count, height / 2, 160));
  });
  return { element };
};
