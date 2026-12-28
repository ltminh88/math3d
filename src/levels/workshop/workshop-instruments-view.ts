// Instrument boards: the balance (workshop-balance-view.ts), the jug with equal marks and its
// water, and thermometers with a red column, a tick every `minorStep` degrees and a number every
// 10. The scale runs 0–50 °C by default; only an estimate tube runs 0–100 °C (R258, R262), so a
// 100 °C boiling-water answer fits it while 1 °C ticks on a reading tube stay ~4 px and readable.
import type { GeoScene } from '../../geometry/geo-scene-types';
import { getLanguage } from '../../i18n/i18n';
import { WEEKDAY_EN } from '../../i18n/weekday-names';
import { formatNumber } from '../../numbers/numbers-format';
import { label, svgEl, svgRoot } from './workshop-shape-svg';
import type { WorkshopStrings } from './workshop-strings';

export { createBalanceView } from './workshop-balance-view';

type Of<K extends GeoScene['kind']> = Extract<GeoScene, { kind: K }>;

/** A thermometer label as drawn: the data keeps its Vietnamese words, the picture
 * speaks the chosen language. Place names and tube letters stay as they are. */
const THERMOMETER_LABEL_EN: Readonly<Record<string, string>> = {
  Sáng: 'Morning',
  Tối: 'Evening',
  ...WEEKDAY_EN,
};
export function thermometerLabel(label: string): string {
  return getLanguage() === 'en' ? (THERMOMETER_LABEL_EN[label] ?? label) : label;
}

const wrap = (className: string, svg: SVGSVGElement): HTMLElement => {
  const element = document.createElement('div');
  element.className = className;
  element.append(svg);
  return element;
};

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
  // An estimate asks how warm it is: its tube shows a "?", for a column would be a reading.
  const asked = scene.max !== undefined;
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
      asked
        ? label([cx, y(tMax / 2)], '?', 'ws-label ws-asked')
        : svgEl('rect', {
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
    const apart =
      thermometerLabel(r.label).length > 1 ? `--from-middle:${i - (n - 1) / 2}` : undefined;
    svg.append(
      label([cx, 255], thermometerLabel(r.label), 'ws-label ws-place-label', 'middle', apart),
    );
  });
  svg.append(label([width - 16, top], '°C', 'ws-label ws-label--small ws-unit-label'));
  return wrap('workshop-thermometers', svg);
}
