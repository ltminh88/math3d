// Bundles of ten sticks and loose sticks. A bundle is ten sticks tied with a band, so a child
// sees the ten inside it. The numbers follow the order of tapping, as in every other picture:
// a bundle adds ten, a loose stick adds one, and a thing already tapped keeps its number, so
// tapping the last stick first shows 1, never the total. Where the loose sticks are the answer
// by themselves (`looseApart`), they count from one and the bundles count 10, 20, 30 beside
// them. Loose sticks stand five to a row at the bundles' pitch, each on a ground a finger can
// hit, and the recount button waits in a strip under them, over nothing.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import { type DrawGrade1Picture, hintClasses } from './grade1-picture';
import type { BundlesScene } from './grade1-scenes';
import { pressable } from './pressable-in-a-picture';
import { drawRecountButton } from './recount-button';
import './grade1-bundles.css';

export const BUNDLE_W = 96;
export const BUNDLE_H = 128;
/** Centre to centre, for bundles and loose sticks alike. */
export const PITCH = 124;
export const GAP = PITCH - BUNDLE_W;
/** The air between one row of bundles and the next, and above the loose sticks. */
export const ROW_GAP = 12;
const STICK_W = 14;
/** The ground a loose stick stands on, and how far the next row of them stands below. */
export const LOOSE_GROUND = { width: 116, height: 112 } as const;
export const LOOSE_ROW = 120;
/** The strip under the sticks that the recount button stands in. */
export const RECOUNT_STRIP = 64;

/** One stick, standing up, its top at (x, y). */
const stick = (x: number, y: number, h: number): SVGRectElement =>
  svgEl('rect', { x, y, width: STICK_W, height: h, rx: 6, class: 'g1-stick' });

/** One bundle of ten sticks tied with a band, its top-left corner at (x, y). */
export function bundleGroup(x: number, y: number): SVGGElement {
  const group = svgEl('g', { class: 'g1-bundle' });
  group.append(
    svgEl('rect', {
      // A ground 112 wide, so a bundle is a finger wide wherever a loose stick is.
      x: x + BUNDLE_W / 2 - 56,
      y,
      width: 112,
      height: BUNDLE_H,
      rx: 18,
      class: 'g1-bundle__ground',
    }),
  );
  for (let s = 0; s < 10; s++) group.append(stick(x + 4 + s * 9, y + 8, BUNDLE_H - 16));
  group.append(
    svgEl('rect', {
      x: x - 2,
      y: y + BUNDLE_H / 2 - 14,
      width: BUNDLE_W + 4,
      height: 28,
      rx: 8,
      class: 'g1-bundle__band',
    }),
  );
  return group;
}

/** One loose stick on its ground, centred at centreX, the ground's top at `top`. */
export function looseGroup(centreX: number, top: number): SVGGElement {
  const group = svgEl('g', { class: 'g1-loose-stick' });
  group.append(
    svgEl('rect', {
      x: centreX - LOOSE_GROUND.width / 2,
      y: top,
      width: LOOSE_GROUND.width,
      height: LOOSE_GROUND.height,
      rx: 14,
      class: 'g1-bundle__ground',
    }),
    // The stick itself, 96 tall, standing in the middle of its ground.
    stick(centreX - STICK_W / 2, top + (LOOSE_GROUND.height - 96) / 2, 96),
  );
  return group;
}

export const drawBundles: DrawGrade1Picture<BundlesScene> = (scene) => {
  const perRow = 5;
  const bundleRows = Math.max(1, Math.ceil(scene.tens / perRow));
  const looseRows = Math.ceil(scene.ones / perRow);
  const columns = Math.max(Math.min(scene.tens, perRow), Math.min(scene.ones, perRow), 1);
  // Wide enough for the recount button under the sticks, however few they are.
  const width = Math.max(columns * PITCH - GAP, 220);
  const bundlesHeight = bundleRows * BUNDLE_H + (bundleRows - 1) * ROW_GAP;
  const looseHeight =
    looseRows === 0 ? 0 : ROW_GAP + looseRows * LOOSE_ROW - (LOOSE_ROW - LOOSE_GROUND.height);
  const height = bundlesHeight + looseHeight + RECOUNT_STRIP;
  const element = sceneRoot(width, height, renderGrade1Prompt({ key: 'pictureOfSticks' }));
  element.setAttribute('viewBox', `-10 -10 ${width + 20} ${height + 20}`);
  element.setAttribute('role', 'group');
  const numbers = svgEl('g', { class: 'g1-bundle-numbers' });
  const spots: { x: number; y: number }[] = [];

  // The count so far: one running total, or two side by side when the loose sticks
  // are counted apart from the bundles.
  let total = 0;
  let looseTotal = 0;
  const counted: { group: SVGGElement; text: SVGTextElement }[] = [];
  let recount: SVGGElement | null = null;
  const showRecount = (): void => {
    const away = counted.length === 0;
    recount?.classList.toggle('g1-recount--away', away);
    recount?.setAttribute('aria-hidden', String(away));
    recount?.setAttribute('tabindex', away ? '-1' : '0');
  };

  const countedThing = (
    group: SVGGElement,
    x: number,
    y: number,
    adds: number,
    apart: boolean,
    label: string,
  ): void => {
    const text = svgEl('text', {
      x,
      y,
      class: 'g1-thing__number g1-bundle__number',
    });
    text.setAttribute('visibility', 'hidden');
    numbers.append(text);
    group.setAttribute('aria-pressed', 'false');
    pressable(group, label, () => {
      if (counted.some((one) => one.group === group)) return;
      if (apart) looseTotal += adds;
      else total += adds;
      text.textContent = String(apart ? looseTotal : total);
      text.setAttribute('visibility', 'visible');
      group.setAttribute('aria-pressed', 'true');
      counted.push({ group, text });
      showRecount();
    });
    element.append(group);
    spots.push({ x, y });
  };

  for (let i = 0; i < scene.tens; i++) {
    const x = (i % perRow) * PITCH;
    const y = Math.floor(i / perRow) * (BUNDLE_H + ROW_GAP);
    const group = bundleGroup(x, y);
    countedThing(
      group,
      x + BUNDLE_W / 2,
      y + BUNDLE_H / 2,
      10,
      false,
      renderGrade1Prompt({ key: 'oneBundle' }),
    );
  }

  const looseY = bundlesHeight + ROW_GAP;
  for (let i = 0; i < scene.ones; i++) {
    const centreX = (i % perRow) * PITCH + BUNDLE_W / 2;
    const top = looseY + Math.floor(i / perRow) * LOOSE_ROW;
    const group = looseGroup(centreX, top);
    countedThing(
      group,
      centreX,
      top + LOOSE_GROUND.height / 2,
      1,
      scene.looseApart === true,
      renderGrade1Prompt({ key: 'oneStick' }),
    );
  }
  element.append(numbers);
  recount = drawRecountButton({ width, height, strip: false, ground: 116, spots }, () => {
    for (const one of counted) {
      one.text.textContent = '';
      one.text.setAttribute('visibility', 'hidden');
      one.group.setAttribute('aria-pressed', 'false');
    }
    counted.length = 0;
    total = 0;
    looseTotal = 0;
    showRecount();
  });
  element.append(recount);
  showRecount();
  return { element, hint: (rung) => hintClasses(element, rung) };
};
