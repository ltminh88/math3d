// A scale whose dial a child reads: the thing stands on the pan at the left, and the dial takes all
// the height the picture has, because the ticks of a dial to 40 kg are the smallest thing in it.
// The numbers stand outside the ring of ticks, so the needle never covers the one it points at.
import { type KilogramDial, numbersEvery } from '../../measurement/kilogram-dial';
import { label, type Pt, svgEl, svgRoot } from './workshop-shape-svg';
import { weighedThing } from './workshop-weighed-things';

const [WIDTH, HEIGHT] = [290, 190];
const MIDDLE: Pt = [195, 95];
const FACE = 93;
const NUMBERS = 77;
const TICKS_END = 61;
/** Reaches into the shortest tick, so the tip touches exactly one. */
const NEEDLE = 57;
/** Degrees from 0 to the last kilogram. The gap at the bottom keeps those two apart. */
const SWEEP = 300;
const PAN: Pt = [52, 132];

/** Unit vectors of a kilogram on the dial: `out` from the middle to its tick, `side` across it. */
function direction(kg: number, max: number): { out: Pt; side: Pt } {
  const turn = ((kg / max - 0.5) * SWEEP * Math.PI) / 180;
  return { out: [Math.sin(turn), -Math.cos(turn)], side: [Math.cos(turn), Math.sin(turn)] };
}

const from = (origin: Pt, along: Pt, length: number): Pt => [
  origin[0] + along[0] * length,
  origin[1] + along[1] * length,
];

function tick(kg: number, max: number, numbered: boolean): SVGLineElement {
  const { out } = direction(kg, max);
  const [x1, y1] = from(MIDDLE, out, TICKS_END - (numbered ? 13 : 8));
  const [x2, y2] = from(MIDDLE, out, TICKS_END);
  const name = numbered ? 'ws-dial-tick ws-dial-tick--numbered' : 'ws-dial-tick';
  return svgEl('line', { x1, y1, x2, y2, class: name });
}

function needle({ kg, max }: KilogramDial): SVGPolygonElement {
  const { out, side } = direction(kg, max);
  const tail = from(MIDDLE, out, -12);
  const corners = [from(MIDDLE, out, NEEDLE), from(tail, side, 5), from(tail, side, -5)];
  return svgEl('polygon', {
    points: corners.map((p) => p.join(',')).join(' '),
    class: 'ws-dial-needle',
  });
}

/** Digits hang a little high on a line set to `middle`; this puts them on the spot by eye. */
const centred = ([x, y]: Pt): Pt => [x, y + 1.5];

function dialFace(dial: KilogramDial): SVGElement[] {
  const { max } = dial;
  const [cx, cy] = MIDDLE;
  const parts: SVGElement[] = [svgEl('circle', { cx, cy, r: FACE, class: 'ws-dial-face' })];
  for (let kg = 0; kg <= max; kg++) {
    const numbered = kg % numbersEvery(max) === 0;
    parts.push(tick(kg, max, numbered));
    if (!numbered) continue;
    const spot = centred(from(MIDDLE, direction(kg, max).out, NUMBERS));
    parts.push(label(spot, String(kg), 'ws-label ws-dial-number'));
  }
  parts.push(
    label([cx, cy + 66], 'kg', 'ws-label ws-dial-unit'),
    needle(dial),
    svgEl('circle', { cx, cy, r: 7, class: 'ws-dial-hub' }),
  );
  return parts;
}

/** The whole scale: `item` picks the drawing on the pan, `itemName` is written under it. */
export function dialScaleSvg(
  dial: KilogramDial,
  item: string,
  itemName: string,
  title: string,
): SVGSVGElement {
  const svg = svgRoot(WIDTH, HEIGHT, title);
  const [x, y] = PAN;
  const thing = weighedThing(item);
  thing.setAttribute('transform', `translate(${x} ${y})`);
  // The name stays under its pan. One too long for that moves right, just clear of the left edge,
  // and stands low enough to run on under the curve of the dial.
  const nameAt = Math.max(x, itemName.length * 3.8 + 3);
  svg.append(
    svgEl('rect', { x: 14, y: y + 13, width: 180, height: 11, rx: 4, class: 'ws-metal' }),
    svgEl('rect', { x: x - 9, y: y + 4, width: 18, height: 12, class: 'ws-metal' }),
    svgEl('path', { d: `M${x - 47},${y}h94l-7,7h-80z`, class: 'ws-pan' }),
    thing,
    ...dialFace(dial),
    label([nameAt, y + 46], itemName, 'ws-label ws-label--small'),
  );
  return svg;
}
