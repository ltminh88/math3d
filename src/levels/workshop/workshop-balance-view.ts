// The balance: items on the left pan, gram weights on the right one. It hangs level while the
// weights are on it and leans to the item when that pan is empty. A platform scale carries what
// no beam could, with a face to read when the scene has a dial.
import type { GeoScene } from '../../geometry/geo-scene-types';
import { dialScaleSvg } from './workshop-dial-scale-view';
import { label, svgEl, svgRoot } from './workshop-shape-svg';
import type { WorkshopStrings } from './workshop-strings';

type Balance = Extract<GeoScene, { kind: 'balance' }>;

const PAN_TOP = 84;
/** The item's pan and the empty one hang this far below and above their level place. */
const LEAN = 8;
const [PIVOT, ARM] = [160, 90];
const WEIGHT_HEIGHT = 26;
const WEIGHT_GAP = 2;
const WEIGHTS_IN_A_ROW = 3;

const wrap = (svg: SVGSVGElement): HTMLElement => {
  const element = document.createElement('div');
  element.className = 'workshop-balance';
  element.append(svg);
  return element;
};

/** The foot of a weight: room for "50g" or "5g" at the 16 px of .ws-label--weight. */
const weightWidth = (grams: number): number => (grams < 10 ? 27 : 35);

/**
 * The weights on the right pan. The child adds the numbers on them, so none
 * may cover another: the heaviest three stand on the pan and the rest on top.
 */
function appendWeights(svg: SVGSVGElement, weights: readonly number[]): void {
  for (let from = 0; from < weights.length; from += WEIGHTS_IN_A_ROW) {
    const row = weights.slice(from, from + WEIGHTS_IN_A_ROW);
    const foot = PAN_TOP - 1 - (from / WEIGHTS_IN_A_ROW) * (WEIGHT_HEIGHT + 1);
    const total = row.reduce((sum, g) => sum + weightWidth(g) + WEIGHT_GAP, -WEIGHT_GAP);
    let left = 250 - total / 2;
    for (const g of row) {
      const w = weightWidth(g);
      svg.append(
        svgEl('path', {
          d: `M${left},${foot}h${w}l-3,-${WEIGHT_HEIGHT}h-${w - 6}z`,
          class: 'ws-weight',
        }),
        label([left + w / 2, foot - WEIGHT_HEIGHT / 2], `${g}g`, 'ws-label ws-label--weight'),
      );
      left += w + WEIGHT_GAP;
    }
  }
}

const GOODS = { class: 'ws-goods' };
/** The second of two different things: it brings its own colours. */
const OTHER_GOODS = { class: 'ws-goods-other', fill: '#9cc46f', stroke: '#4f7a35' };

/** The items side by side around `middle`. */
function appendGoods(svg: SVGSVGElement, scene: Balance, middle: number, cy: number, r: number) {
  const n = scene.count;
  for (let i = 0; i < n; i++) {
    const cx = middle + (i - (n - 1) / 2) * Math.min(22, 80 / n);
    const colours = scene.pair && i > 0 ? OTHER_GOODS : GOODS;
    svg.append(svgEl('circle', { cx, cy, r, ...colours }));
  }
}

/** Stem, beam, strings and pans; the beam turns about its middle until the strings hang true. */
function appendBeam(svg: SVGSVGElement, lean: number): void {
  // The end that rises needs room above it, so a leaning beam starts a little lower.
  const middle = lean ? 18 : 12;
  const beam = { x: 30, y: middle - 4, width: 260, height: 8, rx: 4, class: 'ws-metal' };
  const turn = `rotate(${-tilt(lean)} ${PIVOT} ${middle})`;
  const pan = (left: number, top: number) => `M${left},${top}h112l-12,20h-88z`;
  svg.append(
    svgEl('path', { d: `M150,136h20l-6,${middle + 4 - 136}h-8z`, class: 'ws-metal' }),
    svgEl('rect', lean ? { ...beam, transform: turn } : beam),
    svgEl('path', { d: pan(14, PAN_TOP + lean), class: 'ws-pan' }),
    svgEl('path', { d: pan(194, PAN_TOP - lean), class: 'ws-pan' }),
    svgEl('path', {
      d: [-1, 1]
        .map((s) => `M${PIVOT + s * ARM},${middle + 4 - s * lean}V${PAN_TOP - s * lean}`)
        .join(''),
      class: 'ws-string',
    }),
  );
}

/** Degrees that lower the string of a pan by `lean`. */
const tilt = (lean: number): number => (Math.atan(lean / ARM) * 180) / Math.PI;

export function createBalanceView(
  scene: Balance,
  itemName: string,
  ws: WorkshopStrings,
): HTMLElement {
  if (scene.dial) return wrap(dialScaleSvg(scene.dial, scene.item, itemName, ws('board')));
  const n = scene.count;
  const caption = scene.pair ? ws('bothThings') : n > 1 ? `${n} × ${itemName}` : itemName;
  // Both drawings fill their frame: the height is capped on phones, so empty
  // space above the beam only makes the numbers on the weights smaller.
  if (scene.platform) {
    const svg = svgRoot(320, 84, ws('board'));
    // A flat platform scale (R254): kg estimates weigh whole objects (a
    // watermelon, a chair) that no beam balance could carry — no beam, no
    // pans, no weights.
    svg.append(svgEl('rect', { x: 40, y: 46, width: 240, height: 14, rx: 4, class: 'ws-metal' }));
    appendGoods(svg, scene, 160, 32, 14);
    svg.append(label([160, 74], caption, 'ws-label ws-label--small ws-balance-caption'));
    return wrap(svg);
  }
  const svg = svgRoot(320, 140, ws('board'));
  const { weights } = scene;
  const lean = weights.length > 0 ? 0 : LEAN;
  appendBeam(svg, lean);
  appendGoods(svg, scene, 70, PAN_TOP + lean - 14, 12);
  // The caption stays centred under its pan; only a name too long for the
  // left edge shifts right, just enough to fit. The halo is only for a
  // caption long enough to reach the stem behind it.
  const half = caption.length * 4;
  const cx = Math.max(70, half + 4);
  const halo = cx + half > 150 ? ' ws-label--halo' : '';
  const name = `ws-label ws-label--small ws-balance-caption${halo}`;
  svg.append(label([cx, lean ? 126 : 124], caption, name));
  appendWeights(svg, weights);
  // The "weights" caption belongs to the weights: an empty balance (a
  // convert / estimate scene) has none to name (R254).
  if (weights.length > 0)
    svg.append(label([250, 124], ws('weights'), 'ws-label ws-label--small ws-weights-caption'));
  return wrap(svg);
}
