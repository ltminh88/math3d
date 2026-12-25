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

// Compact vertically for the same reason: two close-up panels stacked on a
// sideways phone left the ruler numbers under 7 px.
const MM = 3.2;
const LEFT = 18;
const TOP = 40;
// Close-up geometry: 30 units per mm, so even scaled into a 360 px frame a
// millimetre stays over 10 px wide and neighbouring ticks stay apart.
const ZOOM_MM = 30;
const ZOOM_LEFT = 41;
const ZOOM_TOP = 96;
const ZOOM_HEIGHT = 68;
const ZOOM_STEP = 76;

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
  const height = ends.length === 0 ? 92 : ZOOM_TOP + ends.length * ZOOM_STEP;
  const svg = svgRoot(width, height, ws('board'));
  const x = (mm: number) => LEFT + mm * MM;
  svg.append(
    svgEl('rect', {
      x: x(scene.fromMm),
      y: 6,
      width: (scene.toMm - scene.fromMm) * MM,
      height: 26,
      rx: 8,
      class: 'ws-object',
    }),
  );
  // The name rides on the object when the bar holds it at full size (about
  // 0.6 of the letter size per character); on a short object it stands
  // beside the bar instead of shrinking under 9 px on a phone.
  const barWidth = (scene.toMm - scene.fromMm) * MM;
  const nameWidth = itemName.length * 12;
  if (barWidth >= nameWidth)
    svg.append(
      label(
        [x((scene.fromMm + scene.toMm) / 2), 20],
        itemName,
        'ws-label ws-label--on ws-ruler-item',
      ),
    );
  else if (width - x(scene.toMm) - 6 >= nameWidth)
    svg.append(label([x(scene.toMm) + 6, 20], itemName, 'ws-label ws-ruler-item', 'start'));
  else if (x(scene.fromMm) - 6 >= nameWidth)
    svg.append(label([x(scene.fromMm) - 6, 20], itemName, 'ws-label ws-ruler-item', 'end'));
  else
    svg.append(label([x((scene.fromMm + scene.toMm) / 2), 20], itemName, 'ws-label ws-ruler-item'));
  svg.append(
    svgEl('rect', { x: 4, y: TOP, width: width - 8, height: 46, rx: 6, class: 'ws-ruler' }),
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
  for (let cm = 0; cm <= scene.maxCm; cm++)
    svg.append(label([x(cm * 10), TOP + 30], String(cm), 'ws-label ws-label--ruler ws-ruler-cm'));
  svg.append(label([width - 18, TOP + 30], 'cm', 'ws-label ws-label--small ws-ruler-unit'));
  ends.forEach((end, index) => {
    const cm = Math.floor(end / 10);
    const top = ZOOM_TOP + index * ZOOM_STEP;
    const zx = (mm: number) => ZOOM_LEFT + mm * ZOOM_MM;
    // Faint joins from the centimetre on the ruler down to the panel corners.
    svg.append(
      svgEl('path', {
        d: `M${x(cm * 10)},${TOP + 46}L${zx(0)},${top}M${x(cm * 10 + 10)},${TOP + 46}L${zx(10)},${top}`,
        class: 'ws-closeup-join',
      }),
    );
    // The centimetre being magnified, outlined on the ruler itself: only its ticks, for a line
    // further down would run through the two numbers under them.
    svg.append(
      svgEl('rect', {
        x: x(cm * 10) - 3,
        y: TOP - 3,
        width: 10 * MM + 6,
        height: 25,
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
        y: top + 5,
        width: to - from,
        height: 15,
        rx: 6,
        class: 'ws-object',
      }),
    );
    let ticks = '';
    for (let mm = 0; mm <= 10; mm++) {
      // The two long ones stop short of the centimetre numbers under them.
      const len = mm % 10 === 0 ? 17 : mm === 5 ? 14 : 10;
      ticks += `M${zx(mm)},${top + 24}v${len}`;
    }
    svg.append(svgEl('path', { d: ticks, class: 'ws-ticks' }));
    if (scene.showMmLabels)
      for (let mm = 1; mm <= 9; mm++)
        svg.append(label([zx(mm), top + 58], String(mm), 'ws-label ws-label--mm'));
    svg.append(label([zx(0), top + 58], String(cm), 'ws-label ws-label--ruler'));
    svg.append(label([zx(10), top + 58], String(cm + 1), 'ws-label ws-label--ruler'));
  });
  element.append(svg);
  return element;
}
