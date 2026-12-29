// A place picture: things standing round a mark, left and right as the child looking at the
// screen sees them. The mark stands in the middle and the things stand clear of it and of each
// other, so no place can be read two ways. A child or a lorry faces one clear way, and the thing
// in front of it stands on the side its face points to. The frame is 420 by 300, so a thing
// stands about 118 px on an iPad and 63 px on a low phone.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import type { DrawGrade1Picture } from './grade1-picture';
import type { WhereScene } from './grade1-scenes';
import { drawPlaceMark, drawPlaceThing } from './place-things-drawing';
import './shapes-and-place.css';

const WIDTH = 420;
const HEIGHT = 300;
const GROUND = 272;

/** A drawing of 120 set down centred at `x, y`, `size` wide, mirrored when `flip`. */
function at(drawing: SVGGElement, x: number, y: number, size: number, flip = false): SVGGElement {
  const scale = size / 120;
  // A wrapper, so a drawing that sets itself down in its box keeps its own transform.
  const placed = svgEl('g', {});
  placed.append(drawing);
  placed.setAttribute(
    'transform',
    flip
      ? `translate(${x + size / 2} ${y - size / 2}) scale(${-scale} ${scale})`
      : `translate(${x - size / 2} ${y - size / 2}) scale(${scale})`,
  );
  return placed;
}

/** A thing standing on the ground: its box's foot on the ground line. */
const onGround = (drawing: SVGGElement, x: number, size: number): SVGGElement =>
  at(drawing, x, GROUND - 2 - size / 2, size);

export const drawWhere: DrawGrade1Picture<WhereScene> = (scene) => {
  const element = sceneRoot(WIDTH, HEIGHT, renderGrade1Prompt({ key: 'wherePicture' }));
  element.classList.add('g1-where-scene');
  const palette = (scene.seed ?? 0) % 6;
  const thing = (id: string, place: number): SVGGElement => drawPlaceThing(id, palette + place * 2);
  element.append(
    svgEl('line', { x1: 12, y1: GROUND, x2: WIDTH - 12, y2: GROUND, class: 'g1-where__ground' }),
  );
  const [a, b, c] = [scene.a, scene.b, scene.c];
  if (scene.layout === 'between') {
    element.append(
      onGround(thing(a, 0), 72, 132),
      onGround(thing(b, 1), 210, 132),
      onGround(thing(c, 2), 348, 132),
    );
    return { element };
  }
  if (scene.layout === 'front') {
    // Only the two things asked about: one in front, one behind, nothing over the mark.
    const direction = scene.direction ?? 1;
    element.append(
      onGround(thing(b, 1), 210 - direction * 148, 124),
      at(drawPlaceMark(scene.mark), 210, GROUND - 74, 144, direction < 0),
      onGround(thing(a, 0), 210 + direction * 148, 124),
    );
    return { element };
  }
  // Side and above: the mark in the middle, on the ground. A thing on it stands on its top
  // surface: a stool's seat, a table's top, a tree's leaves, a crate's lid, a bed's mattress.
  element.append(onGround(drawPlaceMark(scene.mark), 210, 156));
  const topOf: Readonly<Record<string, number>> = {
    stool: GROUND - 106.6,
    table: GROUND - 117,
    tree: GROUND - 142,
    crate: GROUND - 130.3,
    bed: GROUND - 85.8,
  };
  const onMark = (id: string, place: number): SVGGElement =>
    at(thing(id, place), 210, (topOf[scene.mark] ?? GROUND - 101) - 48, 96);
  if (scene.layout === 'side') {
    element.append(onGround(thing(a, 0), 66, 124), onGround(thing(b, 1), 354, 124));
    if (c) element.append(onMark(c, 2));
  } else {
    if (c) element.append(onGround(thing(c, 2), 66, 124));
    // Under the mark, between its legs and clear of its underside; on it, on its top surface.
    element.append(at(thing(b, 1), 210, GROUND - 34, 64), onMark(a, 0));
  }
  return { element };
};
