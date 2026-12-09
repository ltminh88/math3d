// Screen-space name pill under a region icon on the full map, shared by the original regions and
// the expansion regions. Without a `placed` list it draws exactly the recovered call sequence
// (map-render.parity.test.ts); with one, a pill that would cover an earlier pill moves above its
// icon, or is left out when both places are taken.

export const LABEL_TEXT_COLOR = '#194f42';

const PILL_HEIGHT = 24;
/** Pill top and text baseline offsets from the region centre: under the icon (the recovered
 *  place), then above the 26 px icon drawn 10 px over the centre. */
const SLOTS = [
  { pill: 8, text: 20.5 },
  { pill: -51, text: -38.5 },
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

function freeSlot(placed: PillBox[], x: number, y: number, w: number): Slot | undefined {
  for (const slot of SLOTS) {
    const box = { x, y: y + slot.pill, w, h: PILL_HEIGHT };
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
  const slot = placed ? freeSlot(placed, at.x - width / 2, at.y, width) : SLOTS[0];
  if (!slot) return;
  ctx.fillStyle = '#fffbeaee';
  ctx.beginPath();
  ctx.roundRect(at.x - width / 2, at.y + slot.pill, width, PILL_HEIGHT, 12);
  ctx.fill();
  ctx.fillStyle = LABEL_TEXT_COLOR;
  ctx.fillText(name, at.x, at.y + slot.text);
}
