import { describe, expect, it } from 'vitest';
import { panelCover } from './panel-cover';

const box = (left: number, top: number, width: number, height: number) => ({
  left,
  top,
  width,
  right: left + width,
  bottom: top + height,
});
const IPAD = box(0, 0, 1194, 834);

describe('what a question panel covers of the scene', () => {
  it('is nothing while there is no panel', () => {
    expect(panelCover(IPAD, undefined)).toEqual({ coverRight: 0, coverBottom: 0 });
  });

  it('is the strip at the right for a narrow panel, whether it hangs from the top or stands on the bottom', () => {
    expect(panelCover(IPAD, box(778, 76, 400, 742))).toEqual({ coverRight: 424, coverBottom: 0 });
    expect(panelCover(IPAD, box(778, 460, 400, 358))).toEqual({ coverRight: 424, coverBottom: 0 });
    // Notes to pick stand beside their words: a panel half as wide as the screen.
    expect(panelCover(IPAD, box(538, 371, 640, 447))).toEqual({ coverRight: 664, coverBottom: 0 });
  });

  it('is everything from its top edge down for a wide panel and for one across a phone', () => {
    expect(panelCover(IPAD, box(12, 500, 1170, 322))).toEqual({ coverRight: 0, coverBottom: 342 });
    const phone = box(0, 0, 390, 844);
    expect(panelCover(phone, box(12, 420, 366, 412))).toEqual({ coverRight: 0, coverBottom: 432 });
  });

  it('is the bottom for a narrow panel in the middle, as a celebration card on a phone sideways', () => {
    const sideways = box(0, 0, 844, 390);
    expect(panelCover(sideways, box(220, 180, 404, 200))).toEqual({
      coverRight: 0,
      coverBottom: 218,
    });
  });

  it('counts from the edges of the canvas, not of the window', () => {
    expect(panelCover(box(100, 50, 1194, 834), box(878, 126, 400, 742))).toEqual({
      coverRight: 424,
      coverBottom: 0,
    });
  });
});
