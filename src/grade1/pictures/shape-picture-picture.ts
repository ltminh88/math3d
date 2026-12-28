// A picture built of flat shapes, counted by touching: every piece a child taps gets its number
// in its middle and its own outline thickens, the right kind and the wrong kind alike, so
// tapping everything never spells the answer and no new shape appears in the picture. The
// recount button clears the numbers, and the last hint rings one piece of the kind asked for as
// an example, never all of them.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import { pickKey } from '../shapes-and-place/shape-names';
import {
  PICTURE_HEIGHT,
  PICTURE_WIDTH,
  SHAPE_PICTURES,
  type ShapePiece,
} from '../shapes-and-place/shape-pictures';
import { drawShapePiece } from './flat-shape-drawing';
import type { DrawGrade1Picture } from './grade1-picture';
import type { ShapePictureScene } from './grade1-scenes';
import { pressable } from './pressable-in-a-picture';
import { drawRecountButton } from './recount-button';
import './grade1-pictures.css';

const nameOf = (kind: string): string => renderGrade1Prompt({ key: pickKey(kind) });

/** Where a piece's number stands: its middle, a triangle's a little toward its base. */
function numberAt(piece: ShapePiece, flipped: boolean, strip: number): { x: number; y: number } {
  const turn = ((piece.turn ?? 0) * Math.PI) / 180;
  const towardBase = piece.shape === 'triangle' ? piece.h / 6 : 0;
  const dx = -Math.sin(turn) * towardBase;
  const dy = Math.cos(turn) * towardBase;
  return {
    x: flipped ? PICTURE_WIDTH - piece.x - dx : piece.x + dx,
    y: strip + piece.y + dy,
  };
}

export const drawShapePicture: DrawGrade1Picture<ShapePictureScene> = (scene) => {
  const picture = SHAPE_PICTURES.find((one) => one.id === scene.picture);
  if (!picture) throw new Error(`grade 1: no shape picture "${scene.picture}"`);
  const seed = scene.seed ?? 0;
  const palette = seed % 6;
  const flipped = Math.floor(seed / 6) % 2 === 1;
  const present = scene.pieces
    .map((place) => picture.pieces[place])
    .filter((one) => one !== undefined);
  // The recount button stands in a strip of its own above the picture, over no piece.
  const strip = 96;
  const element = sceneRoot(
    PICTURE_WIDTH,
    PICTURE_HEIGHT + strip,
    renderGrade1Prompt({ key: 'shapePicture' }),
  );
  element.setAttribute('role', 'group');
  element.classList.add('g1-shape-picture-scene');
  const board = svgEl('g', {
    transform: flipped
      ? `translate(${PICTURE_WIDTH} ${strip}) scale(-1 1)`
      : `translate(0 ${strip})`,
  });
  element.append(board);
  const order: { setNumber: (n: number | null) => void }[] = [];
  let recount: SVGGElement | null = null;
  const showRecount = (): void => {
    recount?.classList.toggle('g1-recount--away', order.length === 0);
    recount?.setAttribute('aria-hidden', String(order.length === 0));
    recount?.setAttribute('tabindex', order.length === 0 ? '-1' : '0');
  };
  const numbers = svgEl('g', { class: 'g1-numbers' });
  const pieces = present.map((piece) => {
    const group = svgEl('g', {
      class: 'g1-shape-piece',
      transform: `translate(${piece.x} ${piece.y}) rotate(${piece.turn ?? 0})`,
    });
    // A finger may land on a corner of the piece's box; the box itself is never drawn.
    const hit = svgEl('rect', {
      x: -piece.w / 2 - 6,
      y: -piece.h / 2 - 6,
      width: piece.w + 12,
      height: piece.h + 12,
      class: 'g1-shape-piece__hit',
    });
    group.append(hit, drawShapePiece(piece.shape, piece.colour + palette, piece.w, piece.h));
    // The number stands outside the mirrored board, or its digits would read backwards.
    const at = numberAt(piece, flipped, strip);
    const number = svgEl('text', { x: at.x, y: at.y, class: 'g1-thing__number' });
    numbers.append(number);
    const self = {
      setNumber: (n: number | null): void => {
        number.textContent = n === null ? '' : String(n);
        group.setAttribute('aria-pressed', String(n !== null));
      },
    };
    self.setNumber(null);
    pressable(group, nameOf(piece.shape), () => {
      if (order.includes(self)) return;
      order.push(self);
      order.forEach((one, i) => {
        one.setNumber(i + 1);
      });
      showRecount();
    });
    board.append(group);
    return group;
  });
  element.append(numbers);
  recount = drawRecountButton(
    {
      width: PICTURE_WIDTH,
      height: PICTURE_HEIGHT + strip,
      strip: strip > 0,
      ground: 112,
      spots: present,
    },
    () => {
      for (const one of order) one.setNumber(null);
      order.length = 0;
      showRecount();
    },
  );
  element.append(recount);
  showRecount();
  const example = present.findIndex((piece) => piece.shape === scene.asked);
  return {
    element,
    hint: (rung) => {
      if (rung >= 3 && example >= 0) pieces[example]?.classList.add('g1-shape-piece--example');
    },
  };
};
