import { describe, expect, it } from 'vitest';
import type { Box } from './world-label-box';
import { createSignKeeper, type SignBox } from './world-signs-keep-apart';

const sign = (id: string, x: number, y: number, movable = true): SignBox => ({
  id,
  box: { x, y, w: 200, h: 52 },
  movable,
});
const VIEW = { width: 1194, height: 834 };
const parted = (a: Box, b: Box, dy: number) => b.y + dy >= a.y + a.h || b.y + dy + b.h <= a.y;

describe('signs keep apart', () => {
  it('the later of two overlapping signs steps clear of the first', () => {
    const keep = createSignKeeper();
    const first = sign('first', 100, 100);
    const second = sign('second', 120, 118);
    const shifts = keep([first, second], [], VIEW);
    expect(shifts.get('first')).toBeUndefined();
    expect(parted(first.box, second.box, shifts.get('second') ?? 0)).toBe(true);
  });

  it('signs far apart do not move, and a sign that cannot move is made room for', () => {
    const keep = createSignKeeper();
    expect(keep([sign('a', 0, 0), sign('b', 500, 300)], [], VIEW).size).toBe(0);
    const guide = sign('guide', 100, 100, false);
    const other = sign('other', 110, 110);
    const shifts = keep([other, guide], [], VIEW);
    expect(shifts.get('guide')).toBeUndefined();
    expect(parted(guide.box, other.box, shifts.get('other') ?? 0)).toBe(true);
  });

  it('a sign starts stepping before it touches, and walks there a step at a time', () => {
    const keep = createSignKeeper();
    const first = sign('first', 100, 100);
    // Sideways 14 px short of touching: half the step aside is already taken.
    const near = sign('second', 314, 118);
    const early = keep([first, near], [], VIEW).get('second') ?? 0;
    expect(early).toBeGreaterThan(0);
    expect(early).toBeLessThan(38);
    // Now overlapping: it moves at most one step a frame, and arrives parted.
    const over = sign('second', 120, 118);
    let dy = early;
    for (let frame = 0; frame < 20 && !parted(first.box, over.box, dy); frame++) {
      const next = keep([first, over], [], VIEW).get('second') ?? 0;
      expect(Math.abs(next - dy)).toBeLessThanOrEqual(6);
      dy = next;
    }
    expect(parted(first.box, over.box, dy)).toBe(true);
    // And it comes back gradually when the way is clear again.
    const back = keep([first, sign('second', 800, 118)], [], VIEW).get('second') ?? 0;
    expect(back).toBeLessThan(dy);
    expect(back).toBeGreaterThan(0);
  });

  it('three signs in a heap all part, and the HUD sends a sign the other way', () => {
    const keep = createSignKeeper();
    const signs = [sign('a', 100, 100), sign('b', 110, 120), sign('c', 120, 140)];
    const shifts = keep(signs, [], VIEW);
    const boxes = signs.map((one) => ({ ...one.box, y: one.box.y + (shifts.get(one.id) ?? 0) }));
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++)
        expect(parted(boxes[i] as Box, boxes[j] as Box, 0), `${i} ${j}`).toBe(true);

    const blocked = createSignKeeper();
    const topBar: Box = { x: 0, y: 0, w: 1194, h: 60 };
    const under = sign('under', 100, 70);
    const over = sign('over', 110, 52);
    const dy = blocked([under, over], [topBar], VIEW).get('over') ?? 0;
    expect(over.box.y + dy).toBeGreaterThanOrEqual(60);
    expect(parted(under.box, over.box, dy)).toBe(true);
  });
});
