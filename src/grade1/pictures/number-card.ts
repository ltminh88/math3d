// One big number on a card. The child reads it; the picture's label never says it, so the
// speaker cannot give the reading away.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import { type DrawGrade1Picture, hintClasses } from './grade1-picture';
import type { NumberCardScene } from './grade1-scenes';
import './grade1-bundles.css';

export const drawNumberCard: DrawGrade1Picture<NumberCardScene> = (scene) => {
  const element = sceneRoot(320, 240, renderGrade1Prompt({ key: 'pictureOfNumberCard' }));
  element.setAttribute('role', 'img');
  element.append(
    svgEl('rect', { x: 10, y: 10, width: 300, height: 220, rx: 28, class: 'g1-number-card' }),
  );
  const text = svgEl('text', { x: 160, y: 124, class: 'g1-number-card__number' });
  text.textContent = String(scene.n);
  element.append(text);
  return { element, hint: (rung) => hintClasses(element, rung) };
};
