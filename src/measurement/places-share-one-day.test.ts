// A table of thermometers shows several places on one and the same day: a cold day for one of them
// is a cold day for all, and the hottest place is not decided by a single mark.
import { expect, it } from 'vitest';
import type { GeoItem } from '../geometry/geo-scene-types';
import { mulberry32 } from '../learning/seeded-rng';
import { itemForSkill } from '../practice/item-for-skill';
import { PLACE_TEMP } from './measurement-ranges';

/** How warm the day is for a place: 0 at the coldest of its own range, 1 at the hottest. */
function warmthAt(place: string, value: number): number {
  const [lo, hi] = PLACE_TEMP[place] as readonly [number, number];
  return (value - lo) / (hi - lo);
}

it.each([
  ['meas-temperature', 2],
  ['meas-temperature-compare', 1],
  ['meas-temperature-compare', 2],
] as const)('%s, tier %i: the places of a table share one day', (skill, tier) => {
  let tables = 0;
  const faults: string[] = [];
  for (let seed = 1; seed <= 1200; seed++) {
    const { scene } = itemForSkill(skill, mulberry32(seed), tier) as GeoItem;
    if (scene.kind !== 'thermometers') continue;
    const { readings } = scene;
    if (readings.length < 2 || readings.some(({ label }) => !(label in PLACE_TEMP))) continue;
    tables++;
    const warmth = readings.map(({ label, value }) => warmthAt(label, value));
    const values = readings.map(({ value }) => value).sort((a, b) => a - b);
    const nearest = Math.min(...values.slice(1).map((v, i) => v - (values[i] as number)));
    const [least, most] = [Math.min(...warmth), Math.max(...warmth)];
    if (least < 0 || most > 1 || most - least > 0.5 || nearest < 2)
      faults.push(readings.map(({ label, value }) => `${label} ${value}`).join(', '));
  }
  expect(tables).toBeGreaterThan(300);
  expect(faults.slice(0, 10)).toEqual([]);
});
