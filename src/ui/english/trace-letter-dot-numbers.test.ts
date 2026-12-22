import { describe, expect, it } from 'vitest';
import { dotNumbersToHide } from './trace-letter-pad-view';

describe('dotNumbersToHide', () => {
  it('hides an upcoming dot that starts at the same point as the current one', () => {
    // P hoa: both strokes start at [28, 15].
    expect(
      dotNumbersToHide(
        [
          [28, 15],
          [28, 15],
        ],
        0,
        460,
      ),
    ).toEqual(new Set([1]));
  });

  it('shows the number once that dot is the current one', () => {
    expect(
      dotNumbersToHide(
        [
          [28, 15],
          [28, 15],
        ],
        1,
        460,
      ),
    ).toEqual(new Set());
  });

  it('hides only within 44 px of the current dot, at the pad size on screen', () => {
    const starts: [number, number][] = [
      [20, 20],
      [29, 20],
      [40, 20],
    ];
    // 460 px pad: 9% is 41.4 px (hide), 20% is 92 px (show).
    expect(dotNumbersToHide(starts, 0, 460)).toEqual(new Set([1]));
    // 280 px pad: 9% is 25.2 px (hide), 20% is 56 px (show).
    expect(dotNumbersToHide(starts, 0, 280)).toEqual(new Set([1]));
    // A far dot stays numbered even on a big pad.
    expect(
      dotNumbersToHide(
        [
          [20, 20],
          [31, 20],
        ],
        0,
        460,
      ),
    ).toEqual(new Set());
  });

  it('never hides a finished dot or the current one', () => {
    expect(
      dotNumbersToHide(
        [
          [28, 15],
          [28, 15],
          [28, 15],
        ],
        1,
        460,
      ),
    ).toEqual(new Set([2]));
  });
});
