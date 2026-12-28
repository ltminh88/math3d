// The room a scene stands in: chosen biggest for a new question, kept on its side while
// a hint grows the panel, and scored by what the camera truly gives a unit.
import { describe, expect, it } from 'vitest';
import { ForestCamera } from '../forest/forest-camera';
import { createRoomChooser, type Edges, roomBetweenCards, sideOfRoom } from './room-between-cards';

const edges = (left: number, top: number, right: number, bottom: number): Edges => ({
  left,
  top,
  right,
  bottom,
});
const NO_RESERVED = { left: 0, top: 0, right: 0, bottom: 0 };
const SUBJECT = { width: 10, height: 5 };

describe('choosing the room between the cards', () => {
  it('keeps its side when the panel grows a little, leaves it when a third bigger', () => {
    const chooser = createRoomChooser();
    const canvas = edges(0, 0, 1000, 800);
    // Panel on the right: the room beside it wins.
    const panel = edges(620, 100, 988, 700);
    const first = chooser.choose(canvas, [panel], SUBJECT, NO_RESERVED, true);
    expect(sideOfRoom(first)).toBe('beside');
    // The panel grows taller and wider with a hint: below it is now a little bigger,
    // but not a third bigger, so the scene stays beside it.
    const grown = edges(560, 60, 988, 560);
    const kept = chooser.choose(canvas, [grown], SUBJECT, NO_RESERVED, false);
    expect(sideOfRoom(kept)).toBe('beside');
    // The panel takes nearly the whole right side: below is far bigger, so it moves.
    const huge = edges(300, 60, 988, 420);
    const moved = chooser.choose(canvas, [huge], SUBJECT, NO_RESERVED, false);
    expect(sideOfRoom(moved)).toBe('below');
  });

  it('chooses fresh for a new question even on the other side', () => {
    const chooser = createRoomChooser();
    const canvas = edges(0, 0, 1000, 800);
    chooser.choose(canvas, [edges(620, 100, 988, 700)], SUBJECT, NO_RESERVED, true);
    const fresh = chooser.choose(canvas, [edges(560, 60, 988, 560)], SUBJECT, NO_RESERVED, true);
    const best = roomBetweenCards(canvas, [edges(560, 60, 988, 560)], SUBJECT);
    expect(fresh).toEqual(best);
  });

  it('keeps a side for each window size when the device turns with a hint open', () => {
    const chooser = createRoomChooser();
    const wide = edges(0, 0, 1000, 800);
    const tall = edges(0, 0, 800, 1000);
    // Wide, panel on the right: beside it. Turned tall, panel along the bottom: below it.
    const first = chooser.choose(wide, [edges(620, 100, 988, 700)], SUBJECT, NO_RESERVED, true);
    expect(sideOfRoom(first)).toBe('beside');
    const turned = chooser.choose(tall, [edges(100, 620, 700, 988)], SUBJECT, NO_RESERVED, false);
    expect(sideOfRoom(turned)).toBe('below');
    // Back wide with the hint open, below is now a little bigger (48 against 40),
    // but this size had chosen beside, so beside it stays.
    const grownWide = [edges(400, 60, 988, 560)];
    expect(sideOfRoom(roomBetweenCards(wide, grownWide, SUBJECT))).toBe('below');
    const backWide = chooser.choose(wide, grownWide, SUBJECT, NO_RESERVED, false);
    expect(sideOfRoom(backWide)).toBe('beside');
    // Tall again, beside is now a little bigger (60 against 48), but that size
    // had chosen below, so below it stays.
    const grownTall = [edges(600, 80, 788, 760)];
    expect(sideOfRoom(roomBetweenCards(tall, grownTall, SUBJECT))).toBe('beside');
    const backTall = chooser.choose(tall, grownTall, SUBJECT, NO_RESERVED, false);
    expect(sideOfRoom(backTall)).toBe('below');
    // A new question forgets every size: the biggest room wins again at each.
    const fresh = chooser.choose(wide, grownWide, SUBJECT, NO_RESERVED, true);
    expect(sideOfRoom(fresh)).toBe('below');
    const forgotten = chooser.choose(tall, grownTall, SUBJECT, NO_RESERVED, false);
    expect(sideOfRoom(forgotten)).toBe('beside');
  });

  it('scores a low wide strip by the forest camera, not by its raw height', () => {
    // 1080x810, panel right: beside it 680x810, under it a strip 1080x300. The strip's
    // raw height over the subject span flatters it; the camera gives far less there.
    const view = new ForestCamera();
    view.setExtent(5.8);
    const canvas = edges(0, 0, 1080, 810);
    const cards = [edges(12, 12, 320, 90), edges(692, 90, 1068, 510)];
    const room = roomBetweenCards(canvas, cards, view.subject);
    const beside = roomBetweenCards(canvas, cards, view.subject, NO_RESERVED, 'beside');
    expect(room.scale).toBeGreaterThanOrEqual(beside.scale * 0.98);
    expect(sideOfRoom(room)).toBe('beside');
  });

  it('keeps the clearing beside the panel across iPad and phone sizes, friends and pack', () => {
    // The guide stands top-left, the panel on the right. A low strip under the panel
    // must never win over the room beside it, however many friends stand in a row,
    // and the room must stay above the backdrop threshold (scale 12).
    const sizes: [number, number][] = [];
    for (let width = 1000; width <= 1400; width += 100)
      for (let height = 740; height <= 1060; height += 80) sizes.push([width, height]);
    sizes.push([667, 375], [693, 320], [812, 325], [844, 390]);
    for (const [width, height] of sizes)
      for (let friends = 2; friends <= 9; friends++)
        for (const pack of [false, true]) {
          const view = new ForestCamera();
          view.setExtent(pack ? 5.8 : Math.max(3.2, ((friends - 1) / 2) * 2.3 + 1.2));
          const canvas = edges(0, 0, width, height);
          const panelWidth = Math.min(388, Math.round(width * 0.48));
          const cards = [
            edges(12, 12, Math.min(320, width - panelWidth - 24), 90),
            edges(width - panelWidth - 12, 90, width - 12, Math.min(510, height - 12)),
          ];
          const room = roomBetweenCards(canvas, cards, view.subject);
          const beside = roomBetweenCards(canvas, cards, view.subject, NO_RESERVED, 'beside');
          const where = `${width}x${height} friends=${friends} pack=${pack}`;
          // The chosen room truly shows the clearing at least as large as beside
          // the panel; on a phone held sideways it stays beside it.
          expect(room.score ?? 0, where).toBeGreaterThanOrEqual((beside.score ?? 0) * 0.98);
          if (height < 500) expect(sideOfRoom(room), where).toBe('beside');
          expect(room.scale, where).toBeGreaterThanOrEqual(12);
          expect(room.score, where).toBeGreaterThan(0);
        }
  });
});
