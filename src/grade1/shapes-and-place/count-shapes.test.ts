// Counting the shapes in a picture built of them: every piece large enough for a finger and
// clear of its neighbours, so no two pieces make another shape between them, and a rectangle
// never asked for where a square stands to be counted as one.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { countOfKind, countShapes } from './count-shapes';
import { PICTURE_HEIGHT, PICTURE_WIDTH, SHAPE_PICTURES, type ShapePiece } from './shape-pictures';

const TIERS = [1, 2, 3] as const;
const SEEDS = Array.from({ length: 600 }, (_, i) => i + 1);
const items = TIERS.flatMap((tier) =>
  SEEDS.map((seed) => ({ tier, seed, item: countShapes(mulberry32(seed), tier) })),
);

/** The box a piece stands in, turned pieces by the box their corners reach. */
function boxOf(piece: ShapePiece): { x: number; y: number; w: number; h: number } {
  const turn = ((piece.turn ?? 0) * Math.PI) / 180;
  const w = Math.abs(piece.w * Math.cos(turn)) + Math.abs(piece.h * Math.sin(turn));
  const h = Math.abs(piece.w * Math.sin(turn)) + Math.abs(piece.h * Math.cos(turn));
  return { x: piece.x - w / 2, y: piece.y - h / 2, w, h };
}

describe('the pictures built of shapes', () => {
  it('has at least eight of them, each of seven to twelve pieces to choose from', () => {
    expect(SHAPE_PICTURES.length).toBeGreaterThanOrEqual(8);
    for (const picture of SHAPE_PICTURES) {
      expect(picture.pieces.length, picture.id).toBeGreaterThanOrEqual(7);
      expect(picture.pieces.length, picture.id).toBeLessThanOrEqual(12);
    }
  });

  it('keeps every piece finger-sized and inside the picture', () => {
    // The picture is 560 units wide, narrower than the counting pictures, so a piece of 112
    // units stays over 56 px on a low iPad window and over 44 px on a phone.
    expect(PICTURE_WIDTH).toBe(560);
    for (const picture of SHAPE_PICTURES)
      for (const piece of picture.pieces) {
        expect(Math.min(piece.w, piece.h), `${picture.id} ${piece.shape}`).toBeGreaterThanOrEqual(
          112,
        );
        const box = boxOf(piece);
        expect(box.x, picture.id).toBeGreaterThanOrEqual(4);
        expect(box.y, picture.id).toBeGreaterThanOrEqual(4);
        expect(box.x + box.w, picture.id).toBeLessThanOrEqual(PICTURE_WIDTH - 4);
        expect(box.y + box.h, picture.id).toBeLessThanOrEqual(PICTURE_HEIGHT - 4);
      }
  });

  it('keeps the pieces apart, so two of them never make another shape', () => {
    for (const picture of SHAPE_PICTURES)
      for (const [i, one] of picture.pieces.entries())
        for (const other of picture.pieces.slice(i + 1)) {
          const a = boxOf(one);
          const b = boxOf(other);
          const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w));
          const dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h));
          expect(Math.max(dx, dy), `${picture.id} pieces ${i}`).toBeGreaterThanOrEqual(24);
        }
  });

  it('draws rectangles long and squares square in every picture', () => {
    for (const picture of SHAPE_PICTURES)
      for (const piece of picture.pieces) {
        if (piece.shape === 'rectangle')
          expect(
            Math.max(piece.w, piece.h) / Math.min(piece.w, piece.h),
            picture.id,
          ).toBeGreaterThanOrEqual(1.5);
        if (piece.shape === 'square') expect(piece.w, picture.id).toBe(piece.h);
        if (piece.shape === 'circle') expect(piece.w, picture.id).toBe(piece.h);
      }
  });
});

describe('counting the shapes of one kind', () => {
  it('asks how many of a kind the picture holds, and that is the answer', () => {
    for (const { item, tier, seed } of items) {
      expect(item.story.key, `${tier} ${seed}`).toBe('howManyShapes');
      const scene = item.scene as unknown as {
        kind: string;
        picture: string;
        asked: string;
        pieces: number[];
      };
      expect(scene.kind).toBe('g1-shape-picture');
      const picture = SHAPE_PICTURES.find((one) => one.id === scene.picture);
      expect(picture, scene.picture).toBeDefined();
      const asked = String(item.story.params?.shape).replace('k:shape', '').toLowerCase();
      expect(asked).toBe(scene.asked);
      const count = countOfKind(
        picture as NonNullable<typeof picture>,
        scene.asked as never,
        scene.pieces,
      );
      expect(count, `${tier} ${seed}`).toBeGreaterThanOrEqual(2);
      const [step] = item.steps;
      if (step?.kind === 'number') expect(step.answer, `${tier} ${seed}`).toBe(count);
      else if (step?.kind === 'choice') {
        const right = step.options.find((option) => option.correct);
        expect(right?.label.params?.n, `${tier} ${seed}`).toBe(count);
        expect(step.options).toHaveLength(3);
      } else throw new Error(`step of ${tier} ${seed} is neither choice nor number`);
    }
  });

  it('never asks for rectangles in a picture that holds a square', () => {
    for (const { item } of items) {
      const scene = item.scene as unknown as { picture: string; asked: string; pieces: number[] };
      const picture = SHAPE_PICTURES.find((one) => one.id === scene.picture);
      if (scene.asked === 'rectangle')
        expect(countOfKind(picture as NonNullable<typeof picture>, 'square', scene.pieces)).toBe(0);
    }
    // And rectangles are asked for somewhere, in the pictures without squares.
    expect(items.some(({ item }) => (item.scene as { asked: string }).asked === 'rectangle')).toBe(
      true,
    );
  });

  it('fills numbers with picture, kind and pieces, so a run does not ask them twice', () => {
    for (const { item } of items) {
      const scene = item.scene as unknown as { picture: string; asked: string; pieces: number[] };
      expect(item.numbers).toBe(`${scene.picture}:${scene.asked}:${scene.pieces.join('')}`);
    }
    expect(new Set(items.map(({ item }) => item.numbers)).size).toBeGreaterThanOrEqual(48);
  });

  it('asks at least 48 different questions at the first tier and 48 more above it', () => {
    const met = (tiers: readonly number[]): number =>
      new Set(
        items
          .filter(({ tier }) => tiers.includes(tier))
          .slice(0, 200 * tiers.length)
          .map(({ item }) => itemFingerprint(item)),
      ).size;
    expect(met([1])).toBeGreaterThanOrEqual(48);
    expect(met([2, 3])).toBeGreaterThanOrEqual(48);
  });
});
