// A bar picture for a word problem: two parts joining into a whole, with a
// bracket over both, or two bars one over the other with their left edges
// together to compare. The part to find is labelled '?', and the label for a
// screen reader never says the answer.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import { type DrawGrade1Picture, hintClasses } from './grade1-picture';
import type { TwoPartBarScene } from './grade1-scenes';
import './two-part-bar-picture.css';

const WIDTH = 720;
const HEIGHT = 270;
const LEFT = 30;
const BAR_W = WIDTH - LEFT * 2;

const label = (x: number, y: number, text: string, className = 'g1-bar__label') =>
  svgEl('text', { x, y, class: className }, text);

/** A bracket over what lies below it, or under what lies above it, its number on the far side. */
function bracket(x1: number, x2: number, y: number, side: 'over' | 'under', text: string) {
  const away = side === 'over' ? -1 : 1;
  const middle = (x1 + x2) / 2;
  const group = svgEl('g', { class: 'g1-bar__bracket' });
  group.append(
    svgEl('path', {
      d: `M ${x1} ${y - away * 14} V ${y} H ${x2} V ${y - away * 14} M ${middle} ${y} V ${y + away * 10}`,
      class: 'g1-bar__bracket-line',
    }),
    label(middle, y + away * 32, text, 'g1-bar__label g1-bar__label--bracket'),
  );
  return group;
}

export const drawTwoPartBar: DrawGrade1Picture<TwoPartBarScene> = (scene) => {
  const element = sceneRoot(WIDTH, HEIGHT, renderGrade1Prompt({ key: 'pictureOfBar' }));
  element.setAttribute('role', 'group');
  element.setAttribute('data-mode', scene.mode);
  element.setAttribute('data-unknown', scene.unknown);
  const shown = (which: 'first' | 'second', value: number): string =>
    scene.unknown === which ? '?' : String(value);

  if (scene.mode === 'compare') {
    const longest = Math.max(scene.first, scene.second);
    const widthOf = (value: number): number => (value / longest) * BAR_W;
    const bars = [
      { which: 'first' as const, value: scene.first, y: 40 },
      { which: 'second' as const, value: scene.second, y: 124 },
    ];
    for (const bar of bars) {
      const w = widthOf(bar.value);
      element.append(
        svgEl('rect', {
          x: LEFT,
          y: bar.y,
          width: w,
          height: 56,
          rx: 8,
          class: `g1-bar__part g1-bar__part--${bar.which}${
            scene.unknown === bar.which ? ' g1-bar__part--unknown' : ''
          }`,
        }),
        label(LEFT + w / 2, bar.y + 28, shown(bar.which, bar.value)),
      );
    }
    const shorter = LEFT + widthOf(Math.min(scene.first, scene.second));
    const difference =
      scene.unknown === 'difference' ? '?' : String(Math.abs(scene.first - scene.second));
    element.append(bracket(shorter, LEFT + BAR_W, 214, 'under', difference));
  } else {
    const total = scene.first + scene.second;
    const firstW = (scene.first / total) * BAR_W;
    const y = 104;
    const parts = [
      { which: 'first' as const, value: scene.first, x: LEFT, w: firstW },
      { which: 'second' as const, value: scene.second, x: LEFT + firstW, w: BAR_W - firstW },
    ];
    for (const part of parts)
      element.append(
        svgEl('rect', {
          x: part.x,
          y,
          width: part.w,
          height: 68,
          rx: 8,
          class: `g1-bar__part g1-bar__part--${part.which}${
            scene.unknown === part.which ? ' g1-bar__part--unknown' : ''
          }${scene.mode === 'take' && part.which === 'second' ? ' g1-bar__part--taken' : ''}`,
        }),
        label(part.x + part.w / 2, y + 34, shown(part.which, part.value)),
      );
    element.append(
      bracket(LEFT, LEFT + BAR_W, 72, 'over', scene.unknown === 'total' ? '?' : String(total)),
    );
  }
  return { element, hint: (rung) => hintClasses(element, rung) };
};
