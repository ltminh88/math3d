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
    const panel = rect(176, 48, 479, 279);
    expect(coverFor(panel, canvas, true, false)).toEqual({ coverRight: 499, coverBottom: 0 });
  });

  it('a wide panel on the smallest sideways phone still covers the right', () => {
    const canvas = rect(0, 0, 568, 320);
    const panel = rect(120, 57, 436, 259);
    expect(coverFor(panel, canvas, true, false)).toEqual({ coverRight: 456, coverBottom: 0 });
  });
});
