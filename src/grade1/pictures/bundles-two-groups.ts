// Two numbers in bundles and loose sticks: the second group stands apart to
// join the first, or is the part taken away, faded among the first number's
// own bundles and sticks. Counting follows the order of tapping, as in the
// one-number picture; what is gone cannot be tapped.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { sceneRoot } from '../../ui/dialog-scenes/dialog-scene-svg';
import { renderGrade1Prompt } from '../grade1-words';
import {
  BUNDLE_H,
  BUNDLE_W,
  bundleGroup,
  GAP,
  LOOSE_GROUND,
  LOOSE_ROW,
  looseGroup,
  PITCH,
  RECOUNT_STRIP,
  ROW_GAP,
} from './bundles-of-ten';
import { type DrawGrade1Picture, hintClasses } from './grade1-picture';
import type { BundlesScene } from './grade1-scenes';
import { pressable } from './pressable-in-a-picture';
import { drawRecountButton } from './recount-button';
import './grade1-bundles.css';

/** The air between the first group and the second. */
const GROUP_GAP = 40;
/** The most columns that still leave a bundle a finger wide. */
const MOST_COLUMNS = 5;

/** A group that joins another stands in two rows of its own, so it is seen as one group. */
const groupColumns = (count: number): number => Math.ceil(count / 2);

export const drawBundlesTwoGroups: DrawGrade1Picture<BundlesScene> = (scene) => {
  const second = scene.second as NonNullable<BundlesScene['second']>;
  const gone = second.way === 'gone';
  const perRow = 5;
  // Joining draws both numbers; taking away draws the first number with the
  // part gone faded inside it, so no column ever passes nine.
  const bundles = gone ? scene.tens : scene.tens + second.tens;
  const loose = gone ? scene.ones : scene.ones + second.ones;
  const rowsOf = (first: number, more: number): number =>
    gone ? Math.ceil(first / perRow) : Math.min(2, Math.max(first, more));
  const bundleRows = Math.max(1, rowsOf(scene.tens, second.tens));
  const looseRows = rowsOf(scene.ones, second.ones);
  // Joining: the second group starts right of the first; both lines at the same place where
  // that fits, otherwise each line at its own.
  const wide = {
    first: Math.max(groupColumns(scene.tens), groupColumns(scene.ones)),
    second: Math.max(groupColumns(second.tens), groupColumns(second.ones)),
  };
  const together = wide.first + wide.second <= MOST_COLUMNS;
  const startOf = (firstCount: number): number =>
    together ? wide.first : groupColumns(firstCount);
  const placeOf = (i: number, firstCount: number, secondCount: number) => {
    if (gone) return { column: i % perRow, row: Math.floor(i / perRow), gap: 0 };
    const ofSecond = i >= firstCount;
    const k = ofSecond ? i - firstCount : i;
    const across = groupColumns(ofSecond ? secondCount : firstCount);
    const start = ofSecond ? startOf(firstCount) : 0;
    return {
      column: start + (k % across),
      row: Math.floor(k / across),
      gap: ofSecond && start > 0 ? GROUP_GAP : 0,
    };
  };
  const joinedColumns = together
    ? wide.first + wide.second
    : Math.max(
        groupColumns(scene.tens) + groupColumns(second.tens),
        groupColumns(scene.ones) + groupColumns(second.ones),
      );
  const columns = gone
    ? Math.max(Math.min(bundles, perRow), Math.min(loose, perRow), 1)
    : Math.max(joinedColumns, 1);
  const width = Math.max(columns * PITCH - GAP + (gone ? 0 : GROUP_GAP), 220);
  const bundlesHeight = bundleRows * BUNDLE_H + (bundleRows - 1) * ROW_GAP;
  const looseHeight =
    looseRows === 0 ? 0 : ROW_GAP + looseRows * LOOSE_ROW - (LOOSE_ROW - LOOSE_GROUND.height);
  const height = bundlesHeight + looseHeight + RECOUNT_STRIP;
  const element = sceneRoot(width, height, renderGrade1Prompt({ key: 'pictureOfSticks' }));
  element.setAttribute('viewBox', `-10 -10 ${width + 20} ${height + 20}`);
  element.setAttribute('role', 'group');
  element.setAttribute('data-way', second.way);
  const numbers = svgEl('g', { class: 'g1-bundle-numbers' });
  const spots: { x: number; y: number }[] = [];
  const goneGroups: SVGGElement[] = [];

  let total = 0;
  const counted: { group: SVGGElement; text: SVGTextElement }[] = [];
  let recount: SVGGElement | null = null;
  const showRecount = (): void => {
    const away = counted.length === 0;
    recount?.classList.toggle('g1-recount--away', away);
    recount?.setAttribute('aria-hidden', String(away));
    recount?.setAttribute('tabindex', away ? '-1' : '0');
  };

  const thing = (
    group: SVGGElement,
    x: number,
    y: number,
    adds: number,
    ofSecond: boolean,
    label: string,
  ): void => {
    group.setAttribute('data-group', ofSecond ? 'second' : 'first');
    if (ofSecond && gone) {
      group.classList.add('g1-gone');
      goneGroups.push(group);
      element.append(group);
      return;
    }
    const text = svgEl('text', { x, y, class: 'g1-thing__number g1-bundle__number' });
    text.setAttribute('visibility', 'hidden');
    numbers.append(text);
    group.setAttribute('aria-pressed', 'false');
    pressable(group, label, () => {
      if (counted.some((one) => one.group === group)) return;
      total += adds;
      text.textContent = String(total);
      text.setAttribute('visibility', 'visible');
      group.setAttribute('aria-pressed', 'true');
      counted.push({ group, text });
      showRecount();
    });
    element.append(group);
    spots.push({ x, y });
  };

  for (let i = 0; i < bundles; i++) {
    const ofSecond = gone ? i >= scene.tens - second.tens : i >= scene.tens;
    const at = placeOf(i, scene.tens, second.tens);
    const x = at.column * PITCH + at.gap;
    const y = at.row * (BUNDLE_H + ROW_GAP);
    thing(
      bundleGroup(x, y),
      x + BUNDLE_W / 2,
      y + BUNDLE_H / 2,
      10,
      ofSecond,
      renderGrade1Prompt({ key: 'oneBundle' }),
    );
  }
  const looseY = bundlesHeight + ROW_GAP;
  for (let i = 0; i < loose; i++) {
    const ofSecond = gone ? i >= scene.ones - second.ones : i >= scene.ones;
    const at = placeOf(i, scene.ones, second.ones);
    const centreX = at.column * PITCH + BUNDLE_W / 2 + at.gap;
    const top = looseY + at.row * LOOSE_ROW;
    thing(
      looseGroup(centreX, top),
      centreX,
      top + LOOSE_GROUND.height / 2,
      1,
      ofSecond,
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
    showRecount();
  });
  element.append(recount);
  showRecount();
  const fadeGone = (): void => {
    for (const group of goneGroups) group.classList.add('g1-gone--away');
  };
  return {
    element,
    after: (done) => {
      if (done >= 1) fadeGone();
    },
    hint: (rung) => {
      hintClasses(element, rung);
      if (rung >= 3) fadeGone();
    },
  };
};
