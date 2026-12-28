// A picture built of flat shapes, counted by touching: every piece a child taps gets its number,
// the right kind and the wrong kind alike, so tapping everything never spells the answer. The
// recount button clears the numbers, and the last hint rings one piece of the kind asked for as
// an example, never all of them.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import { PICTURE_HEIGHT, PICTURE_WIDTH, SHAPE_PICTURES } from '../shapes-and-place/shape-pictures';
import { drawShapePiece } from './flat-shape-drawing';
import type { DrawGrade1Picture } from './grade1-picture';
import type { ShapePictureScene } from './grade1-scenes';
import { pressable } from './pressable-in-a-picture';
import { drawRecountButton } from './recount-button';
import './grade1-pictures.css';

const nameOf = (kind: string): string =>
  renderGrade1Prompt({ key: `pick${kind.replace(/^./, (c) => c.toUpperCase())}` });

export const drawShapePicture: DrawGrade1Picture<ShapePictureScene> = (scene) => {
  const picture = SHAPE_PICTURES.find((one) => one.id === scene.picture);
  if (!picture) throw new Error(`grade 1: no shape picture "${scene.picture}"`);
  // The recount button stands in a strip of its own above the picture, over no piece.
  const strip = 96;
  const element = sceneRoot(
    PICTURE_WIDTH,
    PICTURE_HEIGHT + strip,
    renderGrade1Prompt({ key: 'shapePicture' }),
  );
  element.setAttribute('role', 'group');
  const board = svgEl('g', {
    transform: scene.flipped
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
  const pieces = picture.pieces.map((piece) => {
    const group = svgEl('g', {
      class: 'g1-shape-piece',
      transform: `translate(${piece.x} ${piece.y}) rotate(${piece.turn ?? 0})`,
    });
    const ground = svgEl('rect', {
      x: -piece.w / 2 - 6,
      y: -piece.h / 2 - 6,
      width: piece.w + 12,
      height: piece.h + 12,
      rx: 18,
      class: 'g1-shape-piece__ground',
    });
    group.append(
      ground,
      drawShapePiece(piece.shape, piece.colour + scene.palette, piece.w, piece.h),
    );
    // The number stands outside the mirrored board, or its digits would read backwards.
    const number = svgEl('text', {
      x: scene.flipped ? PICTURE_WIDTH - piece.x - piece.w / 2 + 18 : piece.x + piece.w / 2 - 18,
      y: strip + piece.y - piece.h / 2 + 24,
      class: 'g1-thing__number',
    });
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
      spots: picture.pieces,
    },
    () => {
      for (const one of order) one.setNumber(null);
      order.length = 0;
      showRecount();
    },
  );
  element.append(recount);
  showRecount();
  const example = picture.pieces.findIndex((piece) => piece.shape === scene.asked);
  return {
    element,
    hint: (rung) => {
      if (rung >= 3 && example >= 0) pieces[example]?.classList.add('g1-shape-piece--example');
    },
  };
};
