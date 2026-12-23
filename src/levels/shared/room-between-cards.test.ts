import { describe, expect, it } from 'vitest';
import { type Edges, roomBetweenCards } from './room-between-cards';

const edges = (left: number, top: number, right: number, bottom: number): Edges => ({
  left,
  top,
  right,
  bottom,
});
/** Friends in a row with the pile of fruit in front of them. */
const FRIENDS = { width: 8, height: 7 };

describe('room between the cards of a level', () => {
  it('is the whole canvas when no card is shown', () => {
    expect(roomBetweenCards(edges(0, 0, 800, 700), [], FRIENDS)).toEqual({
      coverLeft: 0,
      coverTop: 0,
      coverRight: 0,
      coverBottom: 0,
      scale: 100,
    });
  });

  it('lies between guide and panel on an upright phone', () => {
    const cards = [
      edges(12, 16, 120, 60),
      edges(12, 64, 259, 126),
      edges(267, 64, 363, 108),
      edges(200, 16, 363, 50),
      edges(12, 336, 363, 655),
    ];
    const room = roomBetweenCards(edges(0, 0, 375, 667), cards, FRIENDS);
    expect(room).toEqual({
      coverLeft: 0,
      coverTop: 126,
      coverRight: 0,
      coverBottom: 331,
      scale: 30,
    });
  });

  it('lies beside the cards and above the panel on a phone held sideways', () => {
    const cards = [
      edges(12, 16, 126, 60),
      edges(12, 64, 180, 175),
      edges(12, 231, 110, 275),
      edges(12, 327, 170, 363),
      edges(192, 210, 655, 363),
    ];
    const room = roomBetweenCards(edges(0, 0, 667, 375), cards, FRIENDS);
    expect(room).toEqual({
      coverLeft: 180,
      coverTop: 0,
      coverRight: 0,
      coverBottom: 165,
      scale: 30,
    });
  });

  it('is measured from the edges of the canvas, wherever the page puts it', () => {
    const room = roomBetweenCards(edges(100, 50, 900, 650), [edges(100, 400, 900, 650)], FRIENDS);
    expect(room).toEqual({
      coverLeft: 0,
      coverTop: 0,
      coverRight: 0,
      coverBottom: 250,
      scale: 50,
    });
  });

  it('is the wider of two rooms that show the subject equally large', () => {
    const cards = [edges(0, 0, 60, 40), edges(0, 300, 800, 600)];
    // Beside the small card 740 x 300 px are free, under it 800 x 260.
    const tall = roomBetweenCards(edges(0, 0, 800, 600), cards, { width: 1, height: 1 });
    expect(tall).toMatchObject({ coverLeft: 60, coverTop: 0, coverBottom: 300, scale: 300 });
    const narrow = roomBetweenCards(edges(0, 0, 800, 600), cards, { width: 1, height: 0.1 });
    expect(narrow).toMatchObject({ coverLeft: 0, coverTop: 40, coverBottom: 300, scale: 800 });
  });

  it('is nothing when a card covers everything', () => {
    const all = edges(0, 0, 300, 200);
    expect(roomBetweenCards(all, [all], FRIENDS).scale).toBe(0);
  });
});
