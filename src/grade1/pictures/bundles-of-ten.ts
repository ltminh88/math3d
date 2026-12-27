// Bundles of ten sticks and loose sticks. A bundle is ten sticks tied with a band, so a child
// sees the ten inside it; tapping a bundle gives the running total in tens, tapping a loose
// stick counts on from there. The numbers are fixed by place, never by tap order.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import { type DrawGrade1Picture, hintClasses } from './grade1-picture';
import type { BundlesScene } from './grade1-scenes';
import './grade1-bundles.css';

const BUNDLE_W = 96;
const BUNDLE_H = 128;
const GAP = 28;
const STICK_W = 14;
const STICK_GAP = 10;

/** One stick, standing up, its top at (x, y). */
const stick = (x: number, y: number, h: number): SVGRectElement =>
  svgEl('rect', { x, y, width: STICK_W, height: h, rx: 6, class: 'g1-stick' });

function pressable(element: SVGGElement, label: string, press: () => void): void {
  element.setAttribute('role', 'button');
  element.setAttribute('tabindex', '0');
  element.setAttribute('aria-label', label);
  element.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    press();
  });
  element.addEventListener('mousedown', (event) => event.preventDefault());
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    press();
  });
}

export const drawBundles: DrawGrade1Picture<BundlesScene> = (scene) => {
  const perRow = 5;
  const bundleRows = Math.max(1, Math.ceil(scene.tens / perRow));
  const onesWidth = scene.ones === 0 ? 0 : scene.ones * (STICK_W + STICK_GAP) - STICK_GAP;
  const bundlesWidth = Math.min(scene.tens, perRow) * (BUNDLE_W + GAP) - GAP;
  const width = Math.max(bundlesWidth, onesWidth, BUNDLE_W);
  const height = bundleRows * BUNDLE_H + (bundleRows - 1) * GAP + (scene.ones > 0 ? 104 : 0);
  const element = sceneRoot(width, height, renderGrade1Prompt({ key: 'pictureOfSticks' }));
  element.setAttribute('viewBox', `-10 -10 ${width + 20} ${height + 20}`);
  element.setAttribute('role', 'group');
  const numbers = svgEl('g', { class: 'g1-bundle-numbers' });

  const counted = (group: SVGGElement, x: number, y: number, total: number, label: string) => {
    const text = svgEl('text', { x, y, class: 'g1-thing__number g1-bundle__number' });
    text.textContent = String(total);
    text.setAttribute('visibility', 'hidden');
    numbers.append(text);
    pressable(group, label, () => {
      group.setAttribute('aria-pressed', 'true');
      group.classList.add('g1-bundle--counted');
      text.setAttribute('visibility', 'visible');
    });
    element.append(group);
  };

  for (let i = 0; i < scene.tens; i++) {
    const x = (i % perRow) * (BUNDLE_W + GAP);
    const y = Math.floor(i / perRow) * (BUNDLE_H + GAP);
    const group = svgEl('g', { class: 'g1-bundle' });
    group.append(
      svgEl('rect', {
        x: x - 6,
        y: y - 6,
        width: BUNDLE_W + 12,
        height: BUNDLE_H + 12,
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
    counted(
      group,
      x + BUNDLE_W / 2,
      y + BUNDLE_H / 2,
      (i + 1) * 10,
      renderGrade1Prompt({ key: 'oneBundle' }),
    );
  }

  const onesY = bundleRows * (BUNDLE_H + GAP) - GAP + 24;
  for (let i = 0; i < scene.ones; i++) {
    const x = i * (STICK_W + STICK_GAP);
    const group = svgEl('g', { class: 'g1-loose-stick' });
    group.append(
      svgEl('rect', {
        x: x - 8,
        y: onesY - 8,
        width: STICK_W + 16,
        height: 92,
        rx: 14,
        class: 'g1-bundle__ground',
      }),
      stick(x, onesY, 76),
    );
    counted(
      group,
      x + STICK_W / 2,
      onesY - 22,
      scene.tens * 10 + i + 1,
      renderGrade1Prompt({ key: 'oneStick' }),
    );
  }
  element.append(numbers);
  return { element, hint: (rung) => hintClasses(element, rung) };
};
