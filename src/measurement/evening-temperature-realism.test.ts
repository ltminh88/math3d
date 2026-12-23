// The same-day question reads a morning and an evening thermometer. Both used to be drawn from the
// place's whole range, so Hà Nội had evenings of 40 °C, which only the middle of the day reaches.
import { expect, it } from 'vitest';
import type { GeoItem } from '../geometry/geo-scene-types';
import { mulberry32 } from '../learning/seeded-rng';
import { itemForSkill } from '../practice/item-for-skill';

it('no evening is as hot as the middle of the day', () => {
  const hot = new Set<string>();
  const places = new Set<unknown>();
  for (let seed = 1; seed <= 1200; seed++) {
    const item = itemForSkill('meas-temperature-compare', mulberry32(seed), 1) as GeoItem;
    const { scene, story } = item;
    if (story.key !== 'tempSameDay') continue;
    if (scene.kind !== 'thermometers') throw new Error(scene.kind);
    places.add(story.params?.place);
    const [morning, evening] = scene.readings.map((r) => r.value);
    if (morning === undefined || evening === undefined) throw new Error('two readings');
    expect(evening - morning).toBeGreaterThanOrEqual(3);
    if (evening > 34) hot.add(`${story.params?.place} ${evening}`);
  }
  expect(places.size).toBe(6);
  expect([...hot].sort()).toEqual([]);
});
