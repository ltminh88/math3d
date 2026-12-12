// The band threshold is decided by one matchMedia query, never by the
// rounded canvas size: at a fractional viewport height just under the
// threshold the canvas can read as tall enough while the panel CSS has
// no band, and the camera must follow the panel.
import { describe, expect, it } from 'vitest';
import { bandMediaQuery, levelFraming } from './english-level-framing';

const canvas = { left: 0, top: 0, right: 412, bottom: 839 };

describe('the island band threshold', () => {
  it('the query is the one the panel stylesheet carries', () => {
    expect(bandMediaQuery(839)).toBe('(max-width: 760px) and (min-height: 839px)');
  });

  it('at 838.5 the query does not match, so no band framing', () => {
    // The panel stands at top: 140 (no band); the canvas size has already
    // rounded up to 839, which must not resurrect the band.
    const framing = levelFraming({
      size: { width: 412, height: 839 },
      panelBox: { left: 12, top: 140, right: 400, bottom: 827 },
      canvasBox: canvas,
      panelShown: true,
      bandTop: 252,
      bandActive: false,
    });
    expect(framing.coverTop).toBe(0);
    expect(framing.coverBottom).toBe(839 - 140 + 8);
  });

  it('at 839 the query matches and the band framing holds', () => {
    const framing = levelFraming({
      size: { width: 412, height: 839 },
      panelBox: { left: 12, top: 252, right: 400, bottom: 827 },
      canvasBox: canvas,
      panelShown: true,
      bandTop: 252,
      bandActive: true,
    });
    expect(framing.coverTop).toBe(64);
    expect(framing.coverBottom).toBe(839 - 252 + 8);
  });
});
