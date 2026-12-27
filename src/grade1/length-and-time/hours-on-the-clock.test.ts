// Every question about a clock on the full hour, worked out again from its picture and its words.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { renderGrade1Prompt } from '../grade1-words';
import { hoursOnTheClock } from './hours-on-the-clock';
import { MOMENTS } from './moments-of-the-day';

const TIERS = [1, 2, 3] as const;
const SEEDS = Array.from({ length: 600 }, (_, i) => i + 1);
const everyItem = TIERS.flatMap((tier) =>
  SEEDS.map((seed) => ({ tier, seed, item: hoursOnTheClock(mulberry32(seed), tier) })),
);
const toSet = everyItem.filter(({ item }) => item.story.key === 'setTheClock');
const items = everyItem.filter(({ item }) => item.story.key !== 'setTheClock');
const LATER: Readonly<Record<string, number>> = {
  readClock: 0,
  momentOfDay: 0,
  inOneHour: 1,
  oneHourAgo: -1,
  inTwoHours: 2,
  twoHoursAgo: -2,
};
const shownHour = (scene: unknown): number => (scene as { hour: number }).hour;

afterEach(() => setLanguage('vi'));

describe('a clock on the full hour', () => {
  it('asks for the hour on the face, or as many hours later or earlier as the words say', () => {
    for (const { item, tier, seed } of items) {
      const later = LATER[item.story.key];
      expect(later, item.story.key).toBeDefined();
      const hour = ((shownHour(item.scene) - 1 + (later ?? 0) + 12) % 12) + 1;
      expect(item.steps, `tier ${tier} seed ${seed}`).toMatchObject([
        { kind: 'number', answer: hour },
      ]);
      expect(item.scene).toEqual({ kind: 'g1-clock', hour: shownHour(item.scene) });
    }
  });

  it('has the child set the clock itself to the hour it names, at every level', () => {
    for (const tier of TIERS)
      expect(toSet.filter((i) => i.tier === tier).length, `tier ${tier}`).toBeGreaterThan(40);
    // The clock starts at twelve, so that hour would be right before the child has touched it.
    const hours = new Set(toSet.map(({ item }) => item.story.params?.hour));
    expect([...hours].sort((a, b) => Number(a) - Number(b))).toEqual(
      Array.from({ length: 11 }, (_, i) => i + 1),
    );
    for (const { item } of toSet) {
      const { hour } = item.story.params ?? {};
      expect(item.steps).toMatchObject([{ kind: 'set-clock', h: hour, m: 0, snapMinutes: 60 }]);
      expect(item.scene, 'a second clock beside it').toBeUndefined();
    }
  });

  it('shows a moment of the day only at an hour it really happens', () => {
    for (const { item } of items.filter((i) => i.item.story.key === 'momentOfDay')) {
      const doing = String(item.story.params?.doing).slice(2);
      const moment = MOMENTS.find((m) => m.doing === doing);
      expect(moment?.hours, doing).toContain(shownHour(item.scene));
    }
    for (const { doing, hours } of MOMENTS) {
      expect(new Set(hours).size, doing).toBe(hours.length);
      for (const hour of hours) expect(hour >= 1 && hour <= 12, doing).toBe(true);
    }
  });

  it('goes to earlier and later hours only once the child can read the clock', () => {
    for (const { item, tier } of items) {
      const later = Math.abs(LATER[item.story.key] ?? 9);
      expect(later, item.story.key).toBeLessThan(tier === 1 ? 1 : tier === 2 ? 2 : 3);
    }
  });

  it('meets some sixty different questions at the first tier', () => {
    const first = everyItem.filter((i) => i.tier === 1).map(({ item }) => itemFingerprint(item));
    expect(new Set(first).size).toBeGreaterThanOrEqual(58);
  });

  it('asks in few words, for on a low phone the question has two lines beside the clock', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const { item } of everyItem)
        expect(renderGrade1Prompt(item.story).length).toBeLessThanOrEqual(34);
    }
  });

  it('speaks of the hands in its hints, never of a number', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const { item } of everyItem)
        for (const hint of item.hints.flat()) expect(renderGrade1Prompt(hint)).not.toMatch(/\d/);
    }
  });
});
