// Where a thing stands: left and right as the child looking at the screen sees them, always
// against a mark that has no front of its own. In front and behind only where a child or a car
// faces one clear way, and in the middle only where three things stand in a row. Both ways are
// asked: where a thing is, and which thing is there.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import type { Grade1Item } from '../grade1-item';
import { grade1StageGuide, renderGrade1Prompt } from '../grade1-words';
import { FACINGS, LANDMARKS, WHERE_THINGS, whereIsIt } from './where-is-it';

const TIERS = [1, 2, 3] as const;
const SEEDS = Array.from({ length: 600 }, (_, i) => i + 1);
const items = TIERS.flatMap((tier) =>
  SEEDS.map((seed) => ({ tier, seed, item: whereIsIt(mulberry32(seed), tier) })),
);
const optionsOf = (item: Grade1Item) => {
  const [step] = item.steps;
  if (step?.kind !== 'choice') throw new Error(`${item.story.key} is no choice`);
  return step.options;
};
const sceneOf = (item: Grade1Item) => {
  if (item.scene?.kind !== 'g1-where') throw new Error('no where picture');
  return item.scene;
};
/** Where each place of a layout stands, as the child sees the screen. */
const PLACES: Readonly<Record<string, readonly string[]>> = {
  side: ['left', 'right', 'on'],
  above: ['on', 'under', 'left'],
  front: ['front', 'behind'],
  between: ['left', 'middle', 'right'],
};

afterEach(() => setLanguage('vi'));

describe('the marks and the things', () => {
  it('marks left and right only by a thing with no front: stool, table, tree, crate or bed', () => {
    expect([...LANDMARKS].sort()).toEqual(['bed', 'crate', 'stool', 'table', 'tree']);
    expect([...FACINGS].sort()).toEqual(['lorry', 'person']);
    expect(WHERE_THINGS.length).toBeGreaterThanOrEqual(6);
    for (const { item, tier, seed } of items) {
      const scene = sceneOf(item);
      const where = `tier ${tier} seed ${seed}`;
      if (scene.layout === 'side' || scene.layout === 'above')
        expect(LANDMARKS, where).toContain(scene.mark);
      if (scene.layout === 'front') {
        expect(FACINGS, where).toContain(scene.mark);
        expect([1, -1], where).toContain(scene.direction);
      }
      const things = [scene.a, scene.b, scene.c].filter(Boolean);
      expect(new Set(things).size, where).toBe(things.length);
      for (const thing of things) expect(WHERE_THINGS, where).toContain(thing);
    }
  });

  it('keeps in front and behind for the last tier, and the middle in a row of three', () => {
    for (const { item, tier } of items) {
      const scene = sceneOf(item);
      if (scene.layout === 'front') expect(tier).toBe(3);
      if (scene.layout === 'between') {
        expect(tier).toBeGreaterThanOrEqual(2);
        expect([scene.a, scene.b, scene.c].filter(Boolean)).toHaveLength(3);
      }
      if (tier === 1) expect(['side', 'above']).toContain(scene.layout);
    }
    expect(items.some(({ item }) => sceneOf(item).layout === 'front')).toBe(true);
    expect(items.some(({ item }) => sceneOf(item).layout === 'between')).toBe(true);
  });

  it('says in the guide that left and right are as the child sees the screen', () => {
    expect(grade1StageGuide(25)).toContain('theo phía nhìn vào màn hình');
    setLanguage('en');
    expect(grade1StageGuide(25).toLowerCase()).toContain('as you look');
  });
});

describe('the questions', () => {
  it('has exactly one right answer, and it is the place or the thing the picture shows', () => {
    for (const { item, tier, seed } of items) {
      const scene = sceneOf(item);
      const options = optionsOf(item);
      const where = `tier ${tier} seed ${seed} ${item.story.key}`;
      expect(options.length, where).toBeGreaterThanOrEqual(2);
      expect(options.length, where).toBeLessThanOrEqual(3);
      const right = options.filter((option) => option.correct);
      expect(right, where).toHaveLength(1);
      const places = PLACES[scene.layout] as readonly string[];
      const things = [scene.a, scene.b, scene.c];
      const answer = right[0]?.id as string;
      if (places.includes(answer)) {
        // Asked where a named thing stands: the right place is that thing's place.
        const asked = String(item.story.params?.thing ?? '').replace(/^k:place/, '');
        const at = things.findIndex(
          (thing) => thing && asked.toLowerCase() === thing.replace('-', ''),
        );
        expect(at, where).toBeGreaterThanOrEqual(0);
        expect(answer, where).toBe(places[at]);
      } else {
        // Asked which thing stands at a named place: the right thing stands there.
        const place = String(
          item.story.params?.place ?? (scene.layout === 'between' ? 'middle' : ''),
        );
        expect(places, where).toContain(place);
        expect(answer, where).toBe(things[places.indexOf(place)]);
      }
    }
  });

  it('asks both ways, and the answer is not always in the middle', () => {
    const keys = new Set(items.map(({ item }) => item.story.key));
    expect(keys.has('whereSide')).toBe(true);
    expect(keys.has('whichAtPlace')).toBe(true);
    let middle = 0;
    for (const { item } of items) if (optionsOf(item)[1]?.correct) middle++;
    expect(middle / items.length).toBeLessThan(0.5);
    expect(middle / items.length).toBeGreaterThan(0.2);
  });

  it('never asks beside, near or far, and keeps to one short sentence', () => {
    for (const { item, tier, seed } of items) {
      const story = renderGrade1Prompt(item.story);
      expect(story.length, `tier ${tier} seed ${seed} ${story}`).toBeLessThanOrEqual(45);
      expect(story).not.toMatch(/bên cạnh|gần|xa/);
      const [look, plan] = item.hints[0] ?? [];
      for (const hint of [look, plan])
        expect(renderGrade1Prompt(hint as never).length).toBeLessThanOrEqual(79);
    }
  });

  it('asks at least 48 different questions at the first tier and 48 more above it', () => {
    const met = (tiers: readonly number[]): number =>
      new Set(
        items
          .filter(({ tier }) => tiers.includes(tier))
          .slice(0, 200 * tiers.length)
          .map(({ item }) => itemFingerprint(item)),
      ).size;
    expect(met([1])).toBeGreaterThanOrEqual(48);
    expect(met([2, 3])).toBeGreaterThanOrEqual(48);
  });
});
