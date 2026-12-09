import { describe, expect, it } from 'vitest';
import { expansionRegionText } from '../config/expansion-region-strings';
import { EXPANSION_REGIONS } from '../config/expansion-regions';
import { REGIONS } from '../config/regions';
import type { MapDrawState } from './map-draw-state';
import { drawMap } from './map-render';
import { computeWorldMapView, mapHasSidePanel, mapShowsLabels } from './map-view-transform';
import { type CanvasCall, createRecordingContext } from './record-canvas-calls-for-tests';

// The full-map overlay: the region panel sits where the CSS puts it (beside the map on wide or
// short-landscape screens, a bottom sheet on the rest), and the name pills never pile up.
const DESKTOP = [1280, 720] as const;
const TABLETS = [
  [1194, 834],
  [1024, 768],
  [834, 1194],
] as const;
const PHONES = [
  [839, 412],
  [915, 412],
  [740, 360],
  [412, 839],
  [412, 915],
] as const;

type Pill = { x: number; y: number; w: number; h: number };

function namePills(width: number, height: number): Pill[] {
  const calls: CanvasCall[] = [];
  const state: MapDrawState = {
    player: { x: 58, z: 10, facing: 0 },
    milo: { x: -10, z: -2 },
    translate: (text) => text,
    time: 0,
    bridge: 6,
    questComplete: true,
    labels: true,
    avoidLabelOverlap: true,
    expansion: { name: (region) => expansionRegionText(region, 'name') },
  };
  drawMap(createRecordingContext(calls), width, height, computeWorldMapView(width, height), state);
  return calls
    .filter((c) => c[0] === 'roundRect' && c[4] === 24 && c[5] === 12)
    .map(([, x, y, w, h]) => ({ x, y, w, h }) as Pill);
}

const overlap = (a: Pill, b: Pill) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('world map overlay layout', () => {
  it('short landscape phones get the side panel, like the CSS', () => {
    for (const [w, h] of PHONES.filter(([w, h]) => w > h)) expect(mapHasSidePanel(w, h)).toBe(true);
  });

  it('portrait screens up to 900 px wide get the bottom sheet, like the CSS', () => {
    for (const [w, h] of [[834, 1194], ...PHONES.filter(([w, h]) => w < h)] as const)
      expect(mapHasSidePanel(w, h)).toBe(false);
    expect(mapHasSidePanel(1024, 768)).toBe(true);
  });

  it('phones show no name pills: at their scale the names would cover each other', () => {
    for (const [w, h] of PHONES) expect(mapShowsLabels(w, h)).toBe(false);
  });

  it('desktop and tablets show every region name, with no two pills overlapping', () => {
    const regions = REGIONS.length + EXPANSION_REGIONS.length;
    for (const [w, h] of [DESKTOP, ...TABLETS]) {
      expect(mapShowsLabels(w, h)).toBe(true);
      const pills = namePills(w, h);
      expect(pills.length, `${w}x${h}`).toBe(regions);
      for (let i = 0; i < pills.length; i++)
        for (let j = i + 1; j < pills.length; j++)
          expect(overlap(pills[i] as Pill, pills[j] as Pill), `${w}x${h} pills ${i}/${j}`).toBe(
            false,
          );
    }
  });
});
