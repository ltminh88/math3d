// What stands on the pan of the dial scale: flat drawings with few parts, because they are shown
// 60 px high on a phone. Each stands on the point 0,0 (the middle of the pan) and grows upwards.
// The colours stay with the shapes: they belong to the thing, not to the board's style sheet.
import { svgEl } from './workshop-shape-svg';

type Part = readonly [
  tag: 'circle' | 'ellipse' | 'path' | 'rect',
  attrs: Readonly<Record<string, string | number>>,
];

const INK = '#5a4632';

const oval = (cx: number, cy: number, rx: number, ry: number, fill: string): Part => [
  'ellipse',
  { cx, cy, rx, ry, fill },
];
const shape = (d: string, fill: string): Part => ['path', { d, fill }];
const line = (d: string, stroke = INK, width = 2): Part => [
  'path',
  { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round' },
];
const box = (
  x: number,
  y: number,
  width: number,
  height: number,
  rx: number,
  fill: string,
): Part => ['rect', { x, y, width, height, rx, fill }];
const dots = (r: number, ...at: readonly (readonly [number, number])[]): Part[] =>
  at.map(([cx, cy]) => ['circle', { cx, cy, r, fill: INK, stroke: 'none' }]);

const CAT: readonly Part[] = [
  line('M16,-7q22,0 17,-24', '#f0a347', 6),
  oval(0, -19, 19, 19, '#f0a347'),
  shape('M-15,-51v-17l12,7z', '#f0a347'),
  shape('M15,-51v-17l-12,7z', '#f0a347'),
  oval(0, -46, 16, 14, '#f0a347'),
  ...dots(2, [-6, -48], [6, -48]),
  line('M-4,-41q2,3 4,0q2,3 4,0', INK, 1.5),
];

const RABBIT: readonly Part[] = [
  oval(18, -9, 6, 6, '#fffdf8'),
  oval(0, -17, 18, 17, '#f7f2e8'),
  oval(-6, -62, 5, 15, '#f7f2e8'),
  oval(6, -62, 5, 15, '#f7f2e8'),
  oval(0, -40, 14, 13, '#f7f2e8'),
  ...dots(2, [-5, -42], [5, -42]),
  oval(0, -36, 2.5, 2, '#e88f8f'),
];

const dog = (coat: string, ear: string): Part[] => [
  line('M20,-8q18,-4 15,-24', coat, 7),
  oval(0, -24, 22, 24, coat),
  oval(0, -60, 19, 17, coat),
  oval(-18, -57, 7, 15, ear),
  oval(18, -57, 7, 15, ear),
  oval(0, -53, 9, 7, '#f6e3c5'),
  // White round the eyes, or a black dog would seem to have none.
  oval(-7, -64, 3.8, 3.8, '#fffdf8'),
  oval(7, -64, 3.8, 3.8, '#fffdf8'),
  ...dots(2, [-7, -64], [7, -64]),
  ...dots(3, [0, -56]),
];

const suitcase = (fill: string): Part[] => [
  line('M-10,-70v-12h20v12', INK, 4),
  box(-32, -70, 64, 66, 7, fill),
  line('M-16,-64v54M0,-64v54M16,-64v54', '#fffdf8', 2),
  ...dots(4, [-21, -3], [21, -3]),
];

const basket = (fruit: string): Part[] => [
  line('M-38,-32q38,-76 76,0', '#9c6a34', 5),
  ...[-24, -8, 8, 24].map((x) => oval(x, -36, 11, 11, fruit)),
  ...[-15, 1, 17].map((x) => oval(x, -49, 11, 11, fruit)),
  shape('M-44,-34h88l-12,34h-64z', '#d8a25c'),
  line('M-40,-23h80M-36,-12h72', '#9c6a34', 2),
];

/** A child with the pet on one arm, beside the face rather than in front of it. */
const childHolding = (pet: readonly Part[]): Part[] => [
  box(-28, -30, 12, 30, 3, '#3f6fb0'),
  box(-11, -30, 12, 30, 3, '#3f6fb0'),
  shape('M-33,-28l3,-42h33l3,42z', '#e8706a'),
  oval(-13, -88, 17, 17, '#f8d5b0'),
  shape('M-31,-88q-1,-22 18,-22q19,0 18,22q-6,-11 -18,-11q-12,0 -18,11z', '#3b2c24'),
  ...dots(2, [-19, -87], [-7, -87]),
  line('M-17,-80q4,4 8,0', INK, 1.5),
  ...pet.map(
    ([tag, attrs]): Part => [tag, { ...attrs, transform: 'translate(20 -32) scale(0.75)' }],
  ),
  line('M-31,-62q-6,26 14,29q20,3 42,-2', '#f8d5b0', 8),
];

const THINGS: Readonly<Record<string, readonly Part[]>> = {
  'i:kgWatermelon': [
    oval(0, -26, 36, 26, '#62b05a'),
    line('M-21,-45q-9,19 0,38M-1,-50q-4,24 0,48M20,-46q9,20 0,40', '#2f6f3c', 5),
  ],
  'i:kgPumpkin': [
    line('M0,-46q0,-10 8,-12', '#6f8a3c', 6),
    oval(-20, -23, 19, 21, '#ee8b34'),
    oval(20, -23, 19, 21, '#ee8b34'),
    oval(0, -24, 16, 24, '#f59d45'),
  ],
  'i:kgJackfruit': [
    line('M0,-68v-9', '#7d6a35', 6),
    oval(0, -35, 27, 35, '#b9b84f'),
    ...dots(1.6, [-12, -54], [2, -58], [14, -50], [-18, -40], [-4, -44], [10, -38], [20, -32]),
    ...dots(1.6, [-16, -26], [-2, -30], [12, -22], [-10, -13], [4, -14]),
  ],
  'i:kgRiceBag': [
    shape('M-22,-60q22,10 44,0l-7,12h-30z', '#e3d09a'),
    shape('M-15,-49h30q22,24 12,49h-54q-10,-25 12,-49z', '#f1e4bf'),
    line('M-15,-49h30', '#b3541e', 4),
    oval(-7, -20, 3, 6, '#fffdf8'),
    oval(0, -26, 3, 6, '#fffdf8'),
    oval(7, -20, 3, 6, '#fffdf8'),
  ],
  'i:kgCat': CAT,
  'i:kgRabbit': RABBIT,
  'i:kgSchoolbag': [
    line('M-9,-62q9,-14 18,0', INK, 4),
    box(-28, -62, 56, 62, 10, '#3f83c9'),
    box(-19, -27, 38, 20, 4, '#f2c14e'),
    line('M-28,-40h56', INK, 1.5),
  ],
  'i:kgDog': dog('#d9a566', '#a9744a'),
  'i:kgBrownDog': dog('#a9744a', '#7a4f2f'),
  'i:kgBlackDog': dog('#5d5650', '#3a3531'),
  'i:kgSuitcase': suitcase('#4f9a8b'),
  'i:kgRedSuitcase': suitcase('#d9534a'),
  'i:kgBlueSuitcase': suitcase('#3f83c9'),
  'i:kgOrangeBasket': basket('#f59d45'),
  'i:kgMangoBasket': basket('#f4c94c'),
  'i:kgAppleBasket': basket('#e05a4e'),
  'i:kgChildWithCat': childHolding(CAT),
  'i:kgChildWithRabbit': childHolding(RABBIT),
};

/** The drawing of `item` (its `i:` noun); a plain ball for a thing nobody has drawn yet. */
export function weighedThing(item: string): SVGGElement {
  const group = svgEl('g', { class: 'ws-weighed', stroke: INK, 'stroke-width': 1.5 });
  const parts = THINGS[item] ?? [oval(0, -22, 22, 22, '#f0a347')];
  group.append(...parts.map(([tag, attrs]) => svgEl(tag, attrs)));
  return group;
}
