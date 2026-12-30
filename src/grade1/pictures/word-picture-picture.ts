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

/** The single things of a picture string: "👨👩" is two. */
export function graphemes(picture: string): string[] {
  if (picture.startsWith('svg:')) return [picture];
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  return [...segmenter.segment(picture)].map((part) => part.segment);
}

/** One picture standing in a box of `size` at `x, y` (its middle). */
export function wordPictureAt(picture: string, x: number, y: number, size: number): SVGElement {
  if (picture.startsWith('svg:')) {
    const name = picture.slice('svg:'.length);
    const href = VIET_DRAWN_PICTURES[name] ?? LOOK_SVG_PICTURES[name] ?? SVG_PICTURES[name] ?? '';
    return svgEl('image', { x: x - size / 2, y: y - size / 2, width: size, height: size, href });
  }
  const group = svgEl('g', { class: 'g1-word-picture__group' });
  const things = graphemes(picture);
  const cell = size / Math.max(1, things.length);
  things.forEach((thing, at) => {
    const text = svgEl('text', {
      x: x - size / 2 + (at + 0.5) * cell,
      y,
      class: 'g1-word-picture__thing',
      'font-size': cell * 0.78,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
    });
    text.textContent = thing;
    group.append(text);
  });
  return group;
}

export const drawWordPicture: DrawGrade1Picture<WordPictureScene> = (scene) => {
  const cells = scene.pictures.map((picture) => graphemes(picture).length);
  const total = cells.reduce((sum, one) => sum + one, 0) + Math.max(0, cells.length - 1) * 0.6;
  const cell = 160;
  const width = cell * total + 16;
  const height = cell + 16;
  const element = sceneRoot(width, height, 'Tranh');
  element.setAttribute('role', 'img');
  let left = 8;
  scene.pictures.forEach((picture, at) => {
    const box = cell * (cells[at] as number);
    element.append(wordPictureAt(picture, left + box / 2, height / 2, box));
    left += box + cell * 0.6;
  });
  return { element };
};
