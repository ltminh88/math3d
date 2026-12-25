import { describe, expect, it } from 'vitest';
import { type CoverRect, coverFor } from './valley-cover';

const rect = (left: number, top: number, width: number, height: number): CoverRect => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
  width,
});

describe('valley panel cover on low sideways phones (pure)', () => {
  it('a wide panel on a low sideways phone still covers the right', () => {
    const canvas = rect(0, 0, 667, 331);
    const panel = rect(208, 44, 447, 283);
    expect(coverFor(panel, canvas, true, false)).toEqual({ coverRight: 467, coverBottom: 0 });
  });

  it('a wide panel on the smallest sideways phone still covers the right', () => {
    const canvas = rect(0, 0, 568, 320);
    const panel = rect(152, 57, 404, 259);
    expect(coverFor(panel, canvas, true, false)).toEqual({ coverRight: 424, coverBottom: 0 });
  });
});
