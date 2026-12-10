import { describe, expect, it } from 'vitest';
import { expansionRegionText } from '../config/expansion-region-strings';
import { EXPANSION_REGIONS } from '../config/expansion-regions';
import { REGIONS } from '../config/regions';
import type { MapDrawState } from './map-draw-state';
import { drawMap } from './map-render';
import {
  computeWorldMapView,
  fitWorldMapView,
  mapHasSidePanel,
  mapShowsLabels,
} from './map-view-transform';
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

function namePills(width: number, height: number, shown = true): Pill[] {
  const calls: CanvasCall[] = [];
  const state: MapDrawState = {
    player: { x: 58, z: 10, facing: 0 },
    milo: { x: -10, z: -2 },
    translate: (text) => text,
    time: 0,
    bridge: 6,
    questComplete: true,
    labels: shown,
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

  it('every size in the table has its names and panel side, at a map no smaller than the old one', () => {
    // [width, height, labels shown, side panel]. Names show only where they fit without
    // covering each other (map scale 3.2 and up): phones and a low window such as 760x500
    // hide them, where the old map drew all thirteen in a pile. Narrow landscape phones keep
    // the bottom sheet so the map stays as large as the old one. Only a phone turned sideways
    // (up to 480 px high) gets the side panel: a small window such as 800x600 keeps the
    // bottom sheet and its names.
    const table: readonly (readonly [number, number, boolean, boolean])[] = [
      [412, 839, false, false],
      [839, 412, false, true],
      [740, 360, false, true],
      [780, 360, false, true],
      [800, 360, false, true],
      [915, 412, false, true],
      [667, 375, false, false],
      [568, 320, false, false],
      [760, 500, false, false],
      [800, 600, true, false],
      [720, 620, true, false],
      [810, 1080, true, false],
      [1080, 810, true, true],
      [834, 1194, true, false],
      [912, 1368, true, true],
      [940, 700, true, true],
      [960, 540, true, true],
      [1024, 768, true, true],
      [1280, 720, true, true],
    ];
    const regions = REGIONS.length + EXPANSION_REGIONS.length;
    for (const [w, h, labels, side] of table) {
      expect(mapShowsLabels(w, h), `${w}x${h} labels`).toBe(labels);
      expect(mapHasSidePanel(w, h), `${w}x${h} side panel`).toBe(side);
      // The old map: a side panel past 820 px wide, a bottom sheet under it.
      const mainWide = w > 820;
      const mainScale = fitWorldMapView(
        mainWide ? w - 360 : w,
        mainWide ? h : h * 0.62,
        mainWide ? 56 : 22,
      ).scale;
      expect(
        computeWorldMapView(w, h).scale,
        `${w}x${h} scale no smaller than the old map`,
      ).toBeGreaterThanOrEqual(mainScale);
      const pills = namePills(w, h, labels);
      expect(pills.length, `${w}x${h} pills`).toBe(labels ? regions : 0);
      for (let i = 0; i < pills.length; i++)
        for (let j = i + 1; j < pills.length; j++)
          expect(overlap(pills[i] as Pill, pills[j] as Pill), `${w}x${h} pills ${i}/${j}`).toBe(
            false,
          );
    }
  });
});
