import { describe, expect, it } from 'vitest';
import type { Box } from './world-label-box';
import { createSignKeeper, type SignBox, type SignPlace } from './world-signs-keep-apart';

const sign = (id: string, x: number, y: number, movable = true, opacity = 1): SignBox => ({
  id,
  box: { x, y, w: 200, h: 52 },
  movable,
  opacity,
});
const VIEW = { width: 1194, height: 834 };
const parted = (a: Box, b: Box, dy: number) => b.y + dy >= a.y + a.h || b.y + dy + b.h <= a.y;
const dyOf = (places: ReadonlyMap<string, SignPlace>, id: string) => places.get(id)?.dy ?? 0;

describe('signs keep apart', () => {
  it('three signs in a column that touch nothing all stand in their own place', () => {
    const keep = createSignKeeper();
    const places = keep([sign('a', 100, 100), sign('b', 100, 220), sign('c', 100, 340)], [], VIEW);
    expect(dyOf(places, 'a')).toBe(0);
    expect(dyOf(places, 'b')).toBe(0);
    expect(dyOf(places, 'c')).toBe(0);
  });

  it('a sign standing clear sideways of two others does not move', () => {
    const keep = createSignKeeper();
    // 20 px of air sideways from both signs in the column, level with the gap between them.
    const places = keep([sign('a', 100, 100), sign('b', 100, 220), sign('c', 320, 160)], [], VIEW);
    expect(dyOf(places, 'c')).toBe(0);
  });

  it('in a heap of five the signs with no clear place near by hide, then show again', () => {
    const keep = createSignKeeper();
    const heap = [
      sign('a', 100, 100),
      sign('b', 105, 105),
      sign('c', 110, 110),
      sign('d', 115, 115),
      sign('e', 120, 120),
    ];
    const places = keep(heap, [], VIEW);
    const hidden = heap.filter((one) => places.get(one.id)?.hidden);
    expect(hidden.length).toBeGreaterThan(0);
    for (const one of heap) expect(Math.abs(dyOf(places, one.id)), one.id).toBeLessThanOrEqual(80);
    // The visible ones stand parted from each other.
    const standing = heap
      .filter((one) => !places.get(one.id)?.hidden)
      .map((one) => ({ ...one.box, y: one.box.y + dyOf(places, one.id) }));
    for (let i = 0; i < standing.length; i++)
      for (let j = i + 1; j < standing.length; j++) {
        const a = standing[i] as Box;
        const b = standing[j] as Box;
        const across = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        if (across > 0) expect(parted(a, b, 0), `${i} ${j}`).toBe(true);
      }
    // Once the heap thins out, the hidden signs have a place again.
    const again = keep([heap[0] as SignBox, heap[3] as SignBox, heap[4] as SignBox], [], VIEW);
    expect(again.get('d')?.hidden).toBe(false);
    expect(again.get('e')?.hidden).toBe(false);
  });

  it('a sign outside the window or too faint to read neither moves nor pushes', () => {
    const keep = createSignKeeper();
    const places = keep(
      [
        sign('faint', 100, 100, true, 0.2),
        sign('clear', 110, 110),
        sign('away', -400, 300),
        sign('near', 100, 310),
      ],
      [],
      VIEW,
    );
    expect(dyOf(places, 'clear')).toBe(0);
    expect(dyOf(places, 'near')).toBe(0);
    expect(places.get('faint')).toBeUndefined();
    expect(places.get('away')).toBeUndefined();
  });

  it('a sign trembling either side of touching keeps its side, then walks home', () => {
    const keep = createSignKeeper();
    const first = sign('first', 100, 100);
    // Overlapping: the second sign steps below the first.
    expect(dyOf(keep([first, sign('second', 120, 118)], [], VIEW), 'second')).toBe(38);
    // 3 px of overlap, then 3 px of air, back and forth: it stays below, never flips up.
    for (let frame = 0; frame < 6; frame++) {
      const x = frame % 2 === 0 ? 297 : 303;
      expect(dyOf(keep([first, sign('second', x, 118)], [], VIEW), 'second')).toBe(38);
    }
    // Well clear at last: it walks home a step at a time.
    let dy = 38;
    for (let frame = 0; frame < 10 && dy > 0; frame++) {
      const next = dyOf(keep([first, sign('second', 800, 118)], [], VIEW), 'second');
      expect(dy - next).toBeLessThanOrEqual(6);
      expect(next).toBeGreaterThanOrEqual(0);
      dy = next;
    }
    expect(dy).toBe(0);
  });

  it('the later of two overlapping signs steps clear of the first', () => {
    const keep = createSignKeeper();
    const first = sign('first', 100, 100);
    const second = sign('second', 120, 118);
    const places = keep([first, second], [], VIEW);
    expect(dyOf(places, 'first')).toBe(0);
    expect(parted(first.box, second.box, dyOf(places, 'second'))).toBe(true);
  });

  it('signs far apart do not move, and a sign that cannot move is made room for', () => {
    const keep = createSignKeeper();
    const far = keep([sign('a', 0, 0), sign('b', 500, 300)], [], VIEW);
    expect(dyOf(far, 'a')).toBe(0);
    expect(dyOf(far, 'b')).toBe(0);
    const guide = sign('guide', 100, 100, false);
    const other = sign('other', 110, 110);
    const places = keep([other, guide], [], VIEW);
    expect(dyOf(places, 'guide')).toBe(0);
    expect(parted(guide.box, other.box, dyOf(places, 'other'))).toBe(true);
  });

  it('a sign walks to its place a step at a time, and back the same way', () => {
    const keep = createSignKeeper();
    const first = sign('first', 100, 100);
    expect(dyOf(keep([first, sign('second', 800, 118)], [], VIEW), 'second')).toBe(0);
    const over = sign('second', 120, 118);
    let dy = 0;
    for (let frame = 0; frame < 20 && !parted(first.box, over.box, dy); frame++) {
      const next = dyOf(keep([first, over], [], VIEW), 'second');
      expect(Math.abs(next - dy)).toBeLessThanOrEqual(6);
      dy = next;
    }
    expect(parted(first.box, over.box, dy)).toBe(true);
    const back = dyOf(keep([first, sign('second', 800, 118)], [], VIEW), 'second');
    expect(back).toBeLessThan(dy);
    expect(back).toBeGreaterThan(0);
  });

  it('three signs in a heap all part, and the HUD sends a sign the other way', () => {
    const keep = createSignKeeper();
    const signs = [sign('a', 100, 100), sign('b', 110, 120), sign('c', 120, 140)];
    const places = keep(signs, [], VIEW);
    const boxes = signs.map((one) => ({ ...one.box, y: one.box.y + dyOf(places, one.id) }));
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++)
        expect(parted(boxes[i] as Box, boxes[j] as Box, 0), `${i} ${j}`).toBe(true);

    const blocked = createSignKeeper();
    const topBar: Box = { x: 0, y: 0, w: 1194, h: 60 };
    const under = sign('under', 100, 70);
    const over = sign('over', 110, 52);
    const dy = dyOf(blocked([under, over], [topBar], VIEW), 'over');
    expect(over.box.y + dy).toBeGreaterThanOrEqual(60);
    expect(parted(under.box, over.box, dy)).toBe(true);
  });

  it('keeps its way while the other way is only a little nearer, and changes when it is much nearer', () => {
    const keep = createSignKeeper();
    const first = sign('first', 100, 100);
    const walk = (y: number, frames: number): number => {
      let dy = 0;
      for (let i = 0; i < frames; i++)
        dy = dyOf(keep([first, sign('second', 120, y)], [], VIEW), 'second');
      return dy;
    };
    expect(walk(118, 1)).toBe(38);
    // Up is 4 px nearer than down now: it stays below. 24 px nearer: it goes up.
    expect(walk(98, 30)).toBe(58);
    expect(walk(88, 40)).toBe(-44);
  });

  it('a sign never steps out of the window, at the top or at the bottom', () => {
    const top = createSignKeeper()([sign('first', 100, 30), sign('second', 110, 20)], [], VIEW);
    expect(dyOf(top, 'second')).toBe(66);
    const low = createSignKeeper()([sign('first', 100, 760), sign('second', 110, 770)], [], VIEW);
    expect(dyOf(low, 'second')).toBe(-66);
  });

  it('a sign that shows again after hiding stands in its place at once', () => {
    const keep = createSignKeeper();
    const heap = [0, 5, 10, 15, 20].map((by, i) => sign('abcde'[i] as string, 100 + by, 100 + by));
    const packed = keep(heap, [], VIEW);
    expect([packed.get('d')?.hidden, packed.get('e')?.hidden]).toEqual([true, true]);
    const thinned = keep([heap[0], heap[3], heap[4]] as SignBox[], [], VIEW);
    expect([dyOf(thinned, 'd'), dyOf(thinned, 'e')]).toEqual([41, -76]);
  });
});
