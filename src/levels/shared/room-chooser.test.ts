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
});
