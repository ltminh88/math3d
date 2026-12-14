// The band threshold is decided by one matchMedia query, never by the
// rounded canvas size: at a fractional viewport height just under the
// threshold the canvas can read as tall enough while the panel CSS has
// no band, and the camera must follow the panel.
import { describe, expect, it } from 'vitest';
import {
  bandMediaQuery,
  englishSceneWantsRender,
  levelFraming,
  panelCoversScene,
} from './english-level-framing';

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

describe('whether the asking panel covers the scene', () => {
  const box = (left: number, top: number, right: number, bottom: number) => ({
    left,
    top,
    right,
    bottom,
  });

  it('a full-width phone panel from the guide line down covers it', () => {
    // Short phone portrait: the panel docks full width at top 140.
    expect(panelCoversScene(box(12, 140, 400, 768), box(0, 0, 412, 780))).toBe(true);
    // Tall phone, a tall round: the panel jumps over the island band.
    expect(panelCoversScene(box(12, 140, 400, 903), box(0, 0, 412, 915))).toBe(true);
  });

  it('the island band, side panels and the done card leave the scene visible', () => {
    // Tall phone under the band: the islet shows above top 252.
    expect(panelCoversScene(box(12, 252, 400, 903), box(0, 0, 412, 915))).toBe(false);
    // Tablet portrait: the panel is a side card, scene on its left.
    expect(panelCoversScene(box(418, 76, 818, 1178), box(0, 0, 834, 1194))).toBe(false);
    // Desktop: the asking panel grows to 720 on the right, scene still left.
    expect(panelCoversScene(box(544, 76, 1264, 704), box(0, 0, 1280, 720))).toBe(false);
    // Phone landscape: the panel docks right of the guide column.
    expect(panelCoversScene(box(322, 8, 832, 382), box(0, 0, 844, 390))).toBe(false);
    // The done card docks at the bottom; the scene shows above it.
    expect(panelCoversScene(box(12, 420, 400, 768), box(0, 0, 412, 780))).toBe(false);
  });
});

describe('whether the english scene wants rendering', () => {
  const covered = {
    panelBox: { left: 12, top: 140, right: 400, bottom: 768 },
    canvasBox: { left: 0, top: 0, right: 412, bottom: 780 },
    panelHidden: false,
    done: false,
    playerActive: false,
    zoomedRecently: false,
  };

  it('a covered, settled scene does not want rendering', () => {
    expect(englishSceneWantsRender(covered)).toBe(false);
  });

  it('an active child, the done card, a fresh zoom or a hidden panel still render', () => {
    expect(englishSceneWantsRender({ ...covered, playerActive: true })).toBe(true);
    expect(englishSceneWantsRender({ ...covered, done: true })).toBe(true);
    expect(englishSceneWantsRender({ ...covered, zoomedRecently: true })).toBe(true);
    expect(englishSceneWantsRender({ ...covered, panelHidden: true })).toBe(true);
  });
});
