import { describe, expect, it } from 'vitest';
import { type CoverRect, coverFor } from './valley-cover';

const rect = (left: number, top: number, width: number, height: number): CoverRect => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
  width,
});

describe('valley panel cover (pure)', () => {
  it('a portrait bottom sheet covers the bottom', () => {
    const canvas = rect(0, 0, 375, 667);
    const sheet = rect(12, 400, 351, 255);
    expect(coverFor(sheet, canvas, true, false)).toEqual({ coverRight: 0, coverBottom: 275 });
  });

  it('a 360px panel docked right on desktop covers the right', () => {
    const canvas = rect(0, 0, 1280, 720);
    const panel = rect(908, 12, 360, 696);
    expect(coverFor(panel, canvas, true, false)).toEqual({ coverRight: 380, coverBottom: 0 });
  });

  it('a 488px panel docked right on a short landscape phone covers the right', () => {
    const canvas = rect(0, 0, 740, 360);
    const panel = rect(240, 68, 488, 280);
    expect(coverFor(panel, canvas, true, false)).toEqual({ coverRight: 508, coverBottom: 0 });
  });

  it('the celebration card covers the right on desktop', () => {
    const canvas = rect(0, 0, 1280, 720);
    const card = rect(904, 76, 360, 424);
    expect(coverFor(card, canvas, true, true)).toEqual({ coverRight: 384, coverBottom: 0 });
  });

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

  it('a hidden panel covers nothing', () => {
    const canvas = rect(0, 0, 740, 360);
    const panel = rect(240, 68, 488, 280);
    expect(coverFor(panel, canvas, false, false)).toEqual({ coverRight: 0, coverBottom: 0 });
  });
});
