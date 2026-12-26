// VLM's sign steps aside whole when cards or buttons cover part of it, keeps its place while the
// child walks, and stays where it is when there is nowhere clear to step to.
import { describe, expect, it } from 'vitest';
import { ASIDE_MARGIN, placeAside, type Shift, stepAside } from './guide-sign-steps-aside';
import { type Box, intersects, SETTLE_FRAMES } from './world-label-box';

const VIEWPORT = { width: 740, height: 360 };
const sign: Box = { x: 100, y: 100, w: 160, h: 52 };
const questCard: Box = { x: 16, y: 80, w: 220, h: 90 };
const moved = (box: Box, shift: Shift | null): Box => ({
  ...box,
  x: box.x + (shift?.dx ?? 0),
  y: box.y + (shift?.dy ?? 0),
});

describe('placeAside', () => {
  it('leaves a clear sign where it is', () => {
    const button = { x: 400, y: 300, w: 100, h: 44 };
    expect(placeAside(sign, [button], VIEWPORT)).toEqual({ dx: 0, dy: 0 });
  });

  it('steps past the covering card by the smallest shift', () => {
    expect(placeAside(sign, [questCard], VIEWPORT)).toEqual({
      dx: 0,
      dy: questCard.y + questCard.h + ASIDE_MARGIN - sign.y,
    });
  });

  it('does not step into another blocker', () => {
    const below: Box = { x: 16, y: 178, w: 220, h: 44 };
    const shift = placeAside(sign, [questCard, below], VIEWPORT);
    expect(shift).not.toBeNull();
    for (const blocker of [questCard, below])
      expect(intersects(moved(sign, shift), blocker)).toBe(false);
  });

  it('slides along the next card when one step only leads behind it', () => {
    // Right of the quest card lies the area card, and there is no room above, below or left.
    const area: Box = { x: 240, y: 90, w: 200, h: 40 };
    const lesson: Box = { x: 0, y: 178, w: 270, h: 182 };
    const topBar: Box = { x: 0, y: 0, w: 740, h: 60 };
    const shift = placeAside(sign, [questCard, area, lesson, topBar], VIEWPORT);
    expect(shift).toEqual({
      dx: lesson.x + lesson.w + ASIDE_MARGIN - sign.x,
      dy: area.y + area.h + ASIDE_MARGIN - sign.y,
    });
  });

  it('finds the gap past the corner of two cards that lie apart', () => {
    // A wide card with buttons beside it above, a joystick and a tool bar below: the only free
    // place is under the card and right of the joystick, and the sign touches neither yet.
    const blockers: Box[] = [
      { x: 14, y: 10, w: 44, h: 44 },
      { x: 66, y: 7, w: 218, h: 50 },
      { x: 292, y: 14, w: 172, h: 38 },
      { x: 592, y: 10, w: 144, h: 44 },
      { x: 14, y: 62, w: 360, h: 141 },
      { x: 382, y: 62, w: 168, h: 44 },
      { x: 382, y: 114, w: 168, h: 44 },
      { x: 640, y: 62, w: 96, h: 96 },
      { x: 14, y: 234, w: 94, h: 94 },
      { x: 253, y: 272, w: 483, h: 60 },
      { x: 674, y: 204, w: 62, h: 62 },
    ];
    const farOff: Box = { x: 101, y: 4, w: 130, h: 53 };
    const shift = placeAside(farOff, blockers, { width: 750, height: 342 });
    expect(shift).toEqual({ dx: 14, dy: 207 });
    expect(blockers.filter((b) => intersects(moved(farOff, shift), b))).toEqual([]);
  });

  it('comes back inside the window when it has to move anyway', () => {
    const above: Box = { x: 100, y: -5, w: 160, h: 52 };
    const card: Box = { x: 16, y: 20, w: 220, h: 300 };
    const shift = placeAside(above, [card], VIEWPORT);
    expect(shift).toEqual({ dx: card.x + card.w + ASIDE_MARGIN - above.x, dy: 5 });
  });

  it('leaves the other signs readable when there is room elsewhere', () => {
    const below: Box = { x: 90, y: 180, w: 150, h: 50 };
    expect(placeAside(sign, [questCard], VIEWPORT, [below])).toEqual({
      dx: 0,
      dy: questCard.y - ASIDE_MARGIN - sign.h - sign.y,
    });
  });

  it('keeps to the side where it stood before', () => {
    const above = { ...sign, y: questCard.y - ASIDE_MARGIN - sign.h };
    const shift = placeAside(sign, [questCard], VIEWPORT, [], above);
    expect(shift).toEqual({ dx: 0, dy: above.y - sign.y });
  });

  it('rather lies on another sign than behind the chrome', () => {
    const signs: Box[] = [{ x: 0, y: 0, w: 740, h: 360 }];
    expect(placeAside(sign, [questCard], VIEWPORT, signs)).toEqual({ dx: 0, dy: 78 });
  });

  it('gives up when the cards leave no room at all', () => {
    const walls: Box[] = [
      { x: 0, y: 0, w: 740, h: 200 },
      { x: 0, y: 200, w: 740, h: 160 },
    ];
    expect(placeAside(sign, walls, VIEWPORT)).toBeNull();
  });
});

describe('the sign on a walk', () => {
  /** Another sign that drifts by, 4 px a frame, through the place where VLM's sign stands. */
  const driftsBy = (frame: number): Box => ({ x: 420 - 4 * frame, y: 186, w: 200, h: 49 });
  const FRAMES = 150;

  it('is not chased about by a sign that drifts by', () => {
    const places = Array.from({ length: FRAMES }, (_, frame) =>
      moved(sign, stepAside(sign, [questCard], VIEWPORT, [driftsBy(frame)], 0)),
    );
    expect(new Set(places.map(({ x, y }) => `${x} ${y}`)).size).toBe(1);
  });

  it('makes room for the other sign once the child stands still', () => {
    const other = driftsBy(80);
    const walking = moved(sign, stepAside(sign, [questCard], VIEWPORT, [other], 0));
    expect(intersects(walking, other)).toBe(true);
    const standing = moved(sign, stepAside(sign, [questCard], VIEWPORT, [other], SETTLE_FRAMES));
    expect(intersects(standing, other)).toBe(false);
    expect(intersects(standing, questCard)).toBe(false);
  });

  it('stands in its own place on every taller screen', () => {
    const tall = { width: 740, height: 521 };
    expect(stepAside(sign, [questCard], tall, [], SETTLE_FRAMES)).toEqual({ dx: 0, dy: 0 });
  });
});
