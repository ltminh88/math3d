// Two groups of one thing. Joining: the groups stand apart and drift together on the last hint or
// once a step is answered. Hidden: the second group lies under a cloth marked "?", always the same
// cloth whatever lies under it, and no hint lifts it — the things under it are not drawn at all.
import { svgEl } from '../../levels/workshop/workshop-shape-svg';
import { thingName, thingParam } from '../countable-things';
import { renderGrade1Prompt } from '../grade1-words';
import { countingThings } from './countable-thing';
import {
  type DrawGrade1Picture,
  hintClasses,
  pictureRoot,
  recountStrip,
} from './grade1-picture';
import { grade1PictureWords } from './grade1-picture-strings';
import type { TwoGroupsScene } from './grade1-scenes';
import { CELL, gridSpots, strewnSpots } from './thing-layout';

/** The air between the groups before they join. */
const APART = 96;
/** The cloth is one size for every hidden group, so it cannot tell how many lie under it. */
const CLOTH = { width: 288, height: 224 } as const;

// A group stands in two or three columns, never in one long row: two rows of five side by side
// would draw the things too small to touch on the child's iPad.
const columnsOf = (count: number): number => (count <= 2 ? Math.max(1, count) : count <= 6 ? 2 : 3);
const rowsOf = (count: number): number => Math.max(1, Math.ceil(count / columnsOf(count)));

function cloth(x: number, y: number, thing: TwoGroupsScene['thing']): SVGGElement {
  const group = svgEl('g', {
    class: 'g1-cloth',
    role: 'img',
    'aria-label': grade1PictureWords('clothOver', { thing: thingName(thing) }),
  });
  group.append(
    svgEl('rect', {
      x,
      y,
      width: CLOTH.width,
      height: CLOTH.height,
      rx: 34,
      class: 'g1-cloth__cloth',
    }),
  );
  for (let row = 0; row < 3; row++)
    for (let column = 0; column < 4; column++)
      group.append(
        svgEl('circle', {
          cx: x + 42 + column * 68 + (row % 2) * 30,
          cy: y + 40 + row * 72,
          r: 11,
          class: 'g1-cloth__dot',
        }),
      );
  group.append(
    svgEl(
      'text',
      { x: x + CLOTH.width / 2, y: y + CLOTH.height / 2, class: 'g1-cloth__mark' },
      '?',
    ),
  );
  return group;
}

export const drawTwoGroups: DrawGrade1Picture<TwoGroupsScene> = (scene) => {
  const hidden = scene.mode === 'hidden';
  const firstWidth = columnsOf(scene.first) * CELL;
  const secondWidth = hidden ? CLOTH.width : columnsOf(scene.second) * CELL;
  const rows = Math.max(rowsOf(scene.first), hidden ? 2 : rowsOf(scene.second));
  const width = firstWidth + APART + secondWidth;
  const height = rows * CELL;
  const strip = recountStrip(height);
  const element = pictureRoot(width, height + strip, scene.thing);
  if (hidden)
    element.setAttribute(
      'aria-label',
      `${renderGrade1Prompt({ key: 'pictureOf', params: { thing: thingParam(scene.thing) } })} · ${grade1PictureWords('clothOver', { thing: thingName(scene.thing) })}`,
    );

  const laid = (count: number, x: number, seed: number) => {
    const shape = {
      perRow: columnsOf(count),
      columns: columnsOf(count),
      x,
      y: strip + ((rows - rowsOf(count)) * CELL) / 2,
    };
    return scene.seed === undefined
      ? gridSpots(count, shape)
      : strewnSpots(count, seed, shape);
  };
  const first = countingThings(scene.thing, laid(scene.first, 0, scene.seed ?? 1).spots);
  const second = hidden
    ? null
    : countingThings(
        scene.thing,
        laid(scene.second, firstWidth + APART, (scene.seed ?? 1) + 1).spots,
        undefined,
        first.counter,
      );
  // One counting over both groups: the child counts on from the first group into the second.
  const groups = [first, second].filter((group) => group !== null);
  const groupEls = groups.map((group) => {
    const groupEl = svgEl('g', { class: 'g1-group' });
    for (const one of group.things) groupEl.append(one.element);
    element.append(groupEl);
    return groupEl;
  });
  if (hidden)
    element.append(
      cloth(firstWidth + APART, strip + (height - CLOTH.height) / 2, scene.thing),
    );
  element.append(first.recountButton(width));

  const join = (): void => {
    if (hidden) return;
    groupEls[0]?.style.setProperty('transform', `translateX(${APART / 2}px)`);
    groupEls[1]?.style.setProperty('transform', `translateX(${-APART / 2}px)`);
  };
  return {
    element,
    after: (done) => {
      if (done >= 1) join();
    },
    hint: (rung) => {
      hintClasses(element, rung);
      if (rung >= 3) join();
    },
  };
};
