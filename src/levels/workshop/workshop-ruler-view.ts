// Ruler board (thước kẻ): a 0-10 cm ruler with a number at every centimetre, mm ticks from
// tier 2 (tier 1 reads whole centimetres) and the object lying on it from `fromMm` to `toMm`.
// A millimetre is under 2 px wide on a phone, so when the length is read to the millimetre
// each end of the object that is not on a whole centimetre also gets a close-up panel below
// the ruler: its one centimetre redrawn wide, joined to the ruler by faint lines. The panel
// only redraws the ruler segment; it never marks the tick the answer needs.
import type { GeoScene } from '../../geometry/geo-scene-types';
import type { SkillTier } from '../../learning/skill-tiers';
import { label, svgEl, svgRoot } from './workshop-shape-svg';
import type { WorkshopStrings } from './workshop-strings';

type Ruler = Extract<GeoScene, { kind: 'ruler' }>;

const MM = 3.2;
const LEFT = 18;
const TOP = 54;
// Close-up geometry: 30 units per mm, so even scaled into a 360 px frame a
// millimetre stays over 10 px wide and neighbouring ticks stay apart.
const ZOOM_MM = 30;
const ZOOM_LEFT = 41;
const ZOOM_TOP = 128;
const ZOOM_HEIGHT = 78;
const ZOOM_STEP = 88;

export function createRulerView(
  scene: Ruler,
  tier: SkillTier,
  itemName: string,
  ws: WorkshopStrings,
): HTMLElement {
  const element = document.createElement('div');
  element.className = 'workshop-ruler';
  const total = scene.maxCm * 10;
  const width = LEFT * 2 + total * MM + 26;
  const ends = tier === 1 ? [] : [scene.fromMm, scene.toMm].filter((end) => end % 10 !== 0);
  const height = ends.length === 0 ? 112 : ZOOM_TOP + ends.length * ZOOM_STEP;
  const svg = svgRoot(width, height, ws('board'));
  const x = (mm: number) => LEFT + mm * MM;
  svg.append(
    svgEl('rect', {
      x: x(scene.fromMm),
      y: 14,
      width: (scene.toMm - scene.fromMm) * MM,
      height: 30,
      rx: 8,
      class: 'ws-object',
    }),
  );
  if ((scene.toMm - scene.fromMm) * MM > itemName.length * 7)
    svg.append(
      label(
        [x((scene.fromMm + scene.toMm) / 2), 30],
        itemName,
        'ws-label ws-label--on ws-ruler-item',
      ),
    );
  svg.append(
    svgEl('rect', { x: 4, y: TOP, width: width - 8, height: 54, rx: 6, class: 'ws-ruler' }),
  );
  // All ticks in one path: cm long, 5 mm middle, mm short (tier 2+). The
  // ruler itself carries no mm numbers; the close-up below does the reading.
  let d = '';
  for (let mm = 0; mm <= total; mm++) {
    const cm = mm % 10 === 0;
    if (!cm && tier === 1) continue;
    const len = cm ? 20 : mm % 5 === 0 ? 14 : 9;
    d += `M${x(mm)},${TOP}v${len}`;
  }
  svg.append(svgEl('path', { d, class: 'ws-ticks' }));
  const edgeLeft = new Set(ends.map((end) => Math.floor(end / 10)));
  const edgeRight = new Set(ends.map((end) => Math.floor(end / 10) + 1));
  for (let cm = 0; cm <= scene.maxCm; cm++)
    svg.append(
      label(
        [x(cm * 10), TOP + 34],
        String(cm),
        `ws-label ws-label--ruler ws-ruler-cm${edgeLeft.has(cm) ? ' ws-ruler-cm--edge-left' : ''}${edgeRight.has(cm) ? ' ws-ruler-cm--edge-right' : ''}`,
      ),
    );
  svg.append(label([width - 18, TOP + 34], 'cm', 'ws-label ws-label--small ws-ruler-unit'));
  ends.forEach((end, index) => {
    const cm = Math.floor(end / 10);
    const top = ZOOM_TOP + index * ZOOM_STEP;
    const zx = (mm: number) => ZOOM_LEFT + mm * ZOOM_MM;
    // Faint joins from the centimetre on the ruler down to the panel corners.
    svg.append(
      svgEl('path', {
        d: `M${x(cm * 10)},${TOP + 54}L${zx(0)},${top}M${x(cm * 10 + 10)},${TOP + 54}L${zx(10)},${top}`,
        class: 'ws-closeup-join',
      }),
    );
    // The centimetre being magnified, outlined on the ruler itself.
    svg.append(
      svgEl('rect', {
        x: x(cm * 10) - 3,
        y: TOP - 3,
        width: 10 * MM + 6,
        height: 60,
        rx: 4,
        class: 'ws-closeup-outline',
      }),
    );
    svg.append(
      svgEl('rect', {
        x: zx(0) - 14,
        y: top,
        width: 10 * ZOOM_MM + 28,
        height: ZOOM_HEIGHT,
        rx: 6,
        class: 'ws-closeup',
      }),
    );
    // The part of the object inside this centimetre, as a magnifier would
    // show it: filled to the millimetre where the object starts or stops.
    // The tick itself is not marked; the child still counts to it.
    const from = end === scene.fromMm ? zx(end % 10) : zx(0);
    const to = end === scene.fromMm ? zx(10) : zx(end % 10);
    svg.append(
      svgEl('rect', {
        x: from,
        y: top + 6,
        width: to - from,
        height: 18,
        rx: 6,
        class: 'ws-object',
      }),
    );
    let ticks = '';
    for (let mm = 0; mm <= 10; mm++) {
      const len = mm % 10 === 0 ? 20 : mm === 5 ? 15 : 10;
      ticks += `M${zx(mm)},${top + 28}v${len}`;
    }
    svg.append(svgEl('path', { d: ticks, class: 'ws-ticks' }));
    if (scene.showMmLabels)
      for (let mm = 1; mm <= 9; mm++)
        svg.append(label([zx(mm), top + 58], String(mm), 'ws-label ws-label--mm'));
    svg.append(label([zx(0), top + 68], String(cm), 'ws-label ws-label--ruler'));
    svg.append(label([zx(10), top + 68], String(cm + 1), 'ws-label ws-label--ruler'));
  });
  element.append(svg);
  return element;
}
