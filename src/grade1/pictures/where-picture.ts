// A place picture: things standing round a mark, left and right as the child looking at the
// screen sees them. The mark stands in the middle and the things stand clear of it and of each
// other, so no place can be read two ways. A child or a car faces one clear way, and the thing
// in front of it stands on the side its face points to.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import type { DrawGrade1Picture } from './grade1-picture';
import type { WhereScene } from './grade1-scenes';
import { drawPlaceMark, drawPlaceThing } from './place-things-drawing';
import './shapes-and-place.css';

const WIDTH = 560;
const HEIGHT = 260;
const GROUND = 232;

/** A drawing of 120 set down centred at `x, y`, `size` wide, mirrored when `flip`. */
function at(drawing: SVGGElement, x: number, y: number, size: number, flip = false): SVGGElement {
  const scale = size / 120;
  drawing.setAttribute(
    'transform',
    flip
      ? `translate(${x + size / 2} ${y - size / 2}) scale(${-scale} ${scale})`
      : `translate(${x - size / 2} ${y - size / 2}) scale(${scale})`,
  );
  return drawing;
}

export const drawWhere: DrawGrade1Picture<WhereScene> = (scene) => {
  const element = sceneRoot(WIDTH, HEIGHT, renderGrade1Prompt({ key: 'wherePicture' }));
  element.classList.add('g1-where-scene');
  const palette = (scene.seed ?? 0) % 6;
  const thing = (id: string, place: number): SVGGElement => drawPlaceThing(id, palette + place * 2);
  element.append(
    svgEl('line', { x1: 16, y1: GROUND, x2: WIDTH - 16, y2: GROUND, class: 'g1-where__ground' }),
  );
  const [a, b, c] = [scene.a, scene.b, scene.c];
  if (scene.layout === 'between') {
    element.append(
      at(thing(a, 0), 104, GROUND - 66, 132),
      at(thing(b, 1), 280, GROUND - 66, 132),
      at(thing(c, 2), 456, GROUND - 66, 132),
    );
    return { element };
  }
  if (scene.layout === 'front') {
    const direction = scene.direction ?? 1;
    element.append(
      at(thing(b, 1), 280 - direction * 195, GROUND - 64, 128),
      at(drawPlaceMark(scene.mark), 280, GROUND - 82, 164, direction < 0),
      at(thing(a, 0), 280 + direction * 195, GROUND - 64, 128),
      at(thing(c, 2), 280, 44, 84),
    );
    return { element };
  }
  // Side and above: the mark in the middle, on the ground.
  element.append(at(drawPlaceMark(scene.mark), 280, GROUND - 78, 156));
  if (scene.layout === 'side') {
    element.append(
      at(thing(a, 0), 100, GROUND - 64, 128),
      at(thing(b, 1), 460, GROUND - 64, 128),
      at(thing(c, 2), 280, 70, 104),
    );
  } else {
    element.append(
      at(thing(c, 2), 100, GROUND - 64, 128),
      at(thing(b, 1), 280, GROUND - 48, 96),
      at(thing(a, 0), 280, 70, 104),
    );
  }
  return { element };
};
