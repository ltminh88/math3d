// The counting time of a two-group bundle picture: joining, both groups are
// there to touch; gone, the faded part cannot be touched, so only what stays
// counts towards the time.
import { describe, expect, it } from 'vitest';
import { thingsToTouch } from './counting-time';

describe('the things to touch in two groups of bundles', () => {
  it('counts the bundles and sticks left to touch: joined both, gone only what stays', () => {
    const bundles = (way: 'join' | 'gone') =>
      ({
        kind: 'g1-bundles',
        tens: 4,
        ones: 5,
        second: { tens: 3, ones: 2, way },
      }) as const;
    // Joining: 45 and 32 are both there to touch, seven bundles and seven sticks.
    expect(thingsToTouch(bundles('join'))).toBe(7 + 7);
    // Gone: the faded 32 cannot be touched; only the one bundle and three sticks that stay can.
    expect(thingsToTouch(bundles('gone'))).toBe(4 - 3 + (5 - 2));
    expect(thingsToTouch({ kind: 'g1-bundles', tens: 4, ones: 5 })).toBe(9);
  });
});
