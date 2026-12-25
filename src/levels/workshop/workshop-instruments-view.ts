// Instrument boards: the level balance (items left, gram weights right), the jug with equal marks
// and its water, and thermometers with a red column, a tick every `minorStep` degrees and a
// number every 10. The scale runs 0–50 °C by default; only an estimate tube runs 0–100 °C
// (R258, R262), so a 100 °C boiling-water answer fits it while 1 °C ticks on a reading tube
// stay ~4 px and readable.
import type { GeoScene } from '../../geometry/geo-scene-types';
import { formatNumber } from '../../numbers/numbers-format';
import { dialScaleSvg } from './workshop-dial-scale-view';
import { label, svgEl, svgRoot } from './workshop-shape-svg';
import type { WorkshopStrings } from './workshop-strings';

type Of<K extends GeoScene['kind']> = Extract<GeoScene, { kind: K }>;

const wrap = (className: string, svg: SVGSVGElement): HTMLElement => {
  const element = document.createElement('div');
  element.className = className;
  element.append(svg);
  return element;
};

const PAN_TOP = 84;
const WEIGHT_HEIGHT = 26;
const WEIGHT_GAP = 2;
const WEIGHTS_IN_A_ROW = 3;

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

export function createBalanceView(
  scene: Of<'balance'>,
  itemName: string,
  ws: WorkshopStrings,
): HTMLElement {
  if (scene.dial)
    return wrap('workshop-balance', dialScaleSvg(scene.dial, scene.item, itemName, ws('board')));
  // Both drawings fill their frame: the height is capped on phones, so empty
  // space above the beam only makes the numbers on the weights smaller.
  if (scene.platform) {
    const svg = svgRoot(320, 84, ws('board'));
    // A flat platform scale (R254): kg estimates weigh whole objects (a
    // watermelon, a chair) that no beam balance could carry — no beam, no
    // pans, no weights.
    const n = scene.count;
    svg.append(svgEl('rect', { x: 40, y: 46, width: 240, height: 14, rx: 4, class: 'ws-metal' }));
    for (let i = 0; i < n; i++) {
      const cx = 160 + (i - (n - 1) / 2) * Math.min(22, 80 / n);
      svg.append(svgEl('circle', { cx, cy: 32, r: 14, class: 'ws-goods' }));
    }
    svg.append(
      label(
        [160, 74],
        n > 1 ? `${n} × ${itemName}` : itemName,
        'ws-label ws-label--small ws-balance-caption',
      ),
    );
    return wrap('workshop-balance', svg);
  }
  const svg = svgRoot(320, 140, ws('board'));
  svg.append(
    svgEl('path', { d: 'M150,136h20l-6,-120h-8z', class: 'ws-metal' }),
    svgEl('rect', { x: 30, y: 8, width: 260, height: 8, rx: 4, class: 'ws-metal' }),
    svgEl('path', { d: `M14,${PAN_TOP}h112l-12,20h-88z`, class: 'ws-pan' }),
    svgEl('path', { d: `M194,${PAN_TOP}h112l-12,20h-88z`, class: 'ws-pan' }),
    svgEl('path', { d: `M70,16V${PAN_TOP}M250,16V${PAN_TOP}`, class: 'ws-string' }),
  );
  const n = scene.count;
  for (let i = 0; i < n; i++) {
    const cx = 70 + (i - (n - 1) / 2) * Math.min(22, 80 / n);
    svg.append(svgEl('circle', { cx, cy: PAN_TOP - 14, r: 12, class: 'ws-goods' }));
  }
  // The caption stays centred under its pan; only a name too long for the
  // left edge shifts right, just enough to fit. The halo is only for a
  // caption long enough to reach the stem behind it.
  const caption = n > 1 ? `${n} × ${itemName}` : itemName;
  const half = caption.length * 4;
  const cx = Math.max(70, half + 4);
  const halo = cx + half > 150 ? ' ws-label--halo' : '';
  svg.append(label([cx, 124], caption, `ws-label ws-label--small ws-balance-caption${halo}`));
  const weights = scene.weights;
  appendWeights(svg, weights);
  // The "weights" caption belongs to the weights: an empty balance (a
  // convert / estimate scene) has none to name (R254).
  if (weights.length > 0)
    svg.append(label([250, 124], ws('weights'), 'ws-label ws-label--small ws-weights-caption'));
  return wrap('workshop-balance', svg);
}

export function createJugView(scene: Of<'jug'>, ws: WorkshopStrings): HTMLElement {
  const svg = svgRoot(220, 230, ws('board'));
  const [top, bottom, left, right] = [30, 210, 76, 176];
  const step = (bottom - top) / scene.marks;
  const water = bottom - scene.level * step;
  svg.append(
    svgEl('rect', {
      x: left,
      y: water,
      width: right - left,
      height: bottom - water,
      class: 'ws-water',
    }),
    svgEl('path', {
      d: `M${left},${top - 12}v${bottom - top + 12}h${right - left}v-${bottom - top + 12}`,
      class: 'ws-glass',
    }),
    svgEl('path', { d: `M${right},${top + 10}q34,10 0,60`, class: 'ws-glass' }),
  );
  let d = '';
  for (let m = 1; m <= scene.marks; m++) d += `M${left},${bottom - m * step}h22`;
  svg.append(svgEl('path', { d, class: 'ws-marks' }));
  // A litre estimate draws the vessel without its capacity label (R254):
  // a "1000 ml" tag next to a 5–10 l bucket is the wrong instrument.
  if (!scene.hideCapacity)
    svg.append(
      label(
        [left - 8, top],
        `${formatNumber(scene.capacity)} ml`,
        'ws-label ws-label--small ws-jug-capacity',
        'end',
      ),
    );
  svg.append(label([left - 14, bottom], '0', 'ws-label ws-label--small ws-jug-zero'));
  return wrap('workshop-jug', svg);
}

export function createThermometersView(
  scene: Of<'thermometers'>,
  ws: WorkshopStrings,
): HTMLElement {
  // R262: the scale top comes from the scene — 100 only for the estimate
  // tube, 50 for every reading tube (the default).
  const tMax = scene.max ?? 50;
  const n = scene.readings.length;
  const width = Math.max(150, n * 100);
  const svg = svgRoot(width, 265, ws('board'));
  const [top, bottom] = [20, 214];
  const y = (t: number) => bottom - (t / tMax) * (bottom - top);
  scene.readings.forEach((r, i) => {
    const cx = width / (2 * n) + (i * width) / n;
    svg.append(
      svgEl('rect', {
        x: cx - 9,
        y: top - 6,
        width: 18,
        height: bottom - top + 12,
        rx: 9,
        class: 'ws-tube',
      }),
      svgEl('circle', { cx, cy: bottom + 14, r: 13, class: 'ws-bulb' }),
      svgEl('rect', {
        x: cx - 4,
        y: y(r.value),
        width: 8,
        height: bottom - y(r.value) + 8,
        class: 'ws-mercury',
      }),
    );
    let d = '';
    for (let t = 0; t <= tMax; t += scene.minorStep)
      d += `M${cx + 10},${y(t)}h${t % 10 === 0 ? 12 : 6}`;
    svg.append(svgEl('path', { d, class: 'ws-ticks ws-ticks--thin' }));
    for (let t = 0; t <= tMax; t += 10)
      svg.append(
        label([cx - 14, y(t)], String(t), 'ws-label ws-label--small ws-temp-number', 'end'),
      );
    // Names of places part from their neighbours as they grow; "A" and "B" stay under their tubes.
    const apart = r.label.length > 1 ? `--from-middle:${i - (n - 1) / 2}` : undefined;
    svg.append(label([cx, 255], r.label, 'ws-label ws-place-label', 'middle', apart));
  });
  svg.append(label([width - 16, top], '°C', 'ws-label ws-label--small ws-unit-label'));
  return wrap('workshop-thermometers', svg);
}
