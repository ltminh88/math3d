// One band threshold source: the CSS band rule, the camera framing and
// the panel overflow guard all ask the same matchMedia query, so a
// fractional viewport height (838.5 px, canvas clientHeight already
// rounded to 839) can never put the panel in the band while the camera
// frames without it.
import { describe, expect, it } from 'vitest';
import { bandMediaQuery, levelFraming } from './english-level-framing';

const canvasBox = { left: 0, top: 0, right: 412, bottom: 839 };
const panelBox = { left: 12, top: 140, right: 400, bottom: 827 };

describe('band threshold', () => {
  it('the query is the CSS band rule verbatim', () => {
    expect(bandMediaQuery(839)).toBe('(max-width: 760px) and (min-height: 839px)');
  });

  it('838.5 px viewport: query does not match, no band framing', () => {
    // size.height is the rounded canvas height (839); bandActive comes
    // from matchMedia on the real 838.5 px viewport, so it is false.
    const framing = levelFraming({
      size: { width: 412, height: 839 },
      panelBox,
      canvasBox,
      panelShown: true,
      bandTop: 252,
      bandActive: false,
    });
    expect(framing.coverTop).toBe(0);
    expect(framing.coverBottom).toBe(707);
  });

  it('839 px viewport: query matches, band framing', () => {
    const framing = levelFraming({
      size: { width: 412, height: 839 },
      panelBox: { ...panelBox, top: 252 },
      canvasBox,
      panelShown: true,
      bandTop: 252,
      bandActive: true,
    });
    expect(framing.coverTop).toBe(64);
    expect(framing.coverBottom).toBe(595);
  });
});
