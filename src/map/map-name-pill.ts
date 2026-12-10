// Screen-space name pill under a region icon on the full map, shared by the original regions and
// the expansion regions. Without a `placed` list it draws exactly the recovered call sequence
// (map-render.parity.test.ts); with one, a pill that would cover an earlier pill tries the next
// place — above its icon, then to its left, then to its right — or is left out when all four
// places are taken.

export const LABEL_TEXT_COLOR = '#194f42';

const PILL_HEIGHT = 24;
/** Pill top and text baseline offsets from the region centre: under the icon (the recovered
 *  place), above the 26 px icon drawn 10 px over the centre, then beside the icon, centred
 *  on it. `dx` is the pill's left edge from the icon centre: the side places clear the icon
 *  by 16 px. */
const SLOTS = [
  { dx: (w: number) => -w / 2, pill: 8, text: 20.5 },
  { dx: (w: number) => -w / 2, pill: -51, text: -38.5 },
  { dx: (w: number) => -w - 16, pill: -12, text: 0.5 },
  { dx: (_w: number) => 16, pill: -12, text: 0.5 },
] as const;
type Slot = (typeof SLOTS)[number];

export interface PillBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

const overlaps = (a: PillBox, b: PillBox) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

function freeSlot(placed: PillBox[], at: { x: number; y: number }, w: number): Slot | undefined {
  for (const slot of SLOTS) {
    const box = { x: at.x + slot.dx(w), y: at.y + slot.pill, w, h: PILL_HEIGHT };
    if (placed.some((p) => overlaps(p, box))) continue;
    placed.push(box);
    return slot;
  }
  return undefined;
}

export function drawNamePill(
  ctx: CanvasRenderingContext2D,
  name: string,
  at: { x: number; y: number },
  placed: PillBox[] | undefined,
): void {
  ctx.font = '800 14px Nunito, "Trebuchet MS", sans-serif';
  const width = ctx.measureText(name).width + 18;
  const slot = placed ? freeSlot(placed, at, width) : SLOTS[0];
  if (!slot) return;
  ctx.fillStyle = '#fffbeaee';
  ctx.beginPath();
  ctx.roundRect(at.x + slot.dx(width), at.y + slot.pill, width, PILL_HEIGHT, 12);
  ctx.fill();
  ctx.fillStyle = LABEL_TEXT_COLOR;
  ctx.fillText(name, at.x + slot.dx(width) + width / 2, at.y + slot.text);
}
