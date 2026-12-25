// A turned block's length used to lie on the block's letter: the lengths only made room for
// each other and for the block, never for the letter standing over it.
import { describe, expect, it } from 'vitest';
import { edgeChipCentres } from './valley-edge-chips';

describe('a length beside a letter', () => {
  it('moves out until it is clear of the letter', () => {
    const letter = { x: 100, y: 60, width: 24, height: 21 };
    const [at] = edgeChipCentres(
      [{ x: 100, y: 80, outX: 100, outY: 70, width: 37, height: 18 }],
      [],
      [letter],
    );
    if (!at) throw new Error('no place for the length');
    const across = (37 + letter.width) / 2 - Math.abs(at.x - letter.x);
    const down = (18 + letter.height) / 2 - Math.abs(at.y - letter.y);
    expect(Math.min(across, down)).toBeLessThanOrEqual(0);
  });
});
