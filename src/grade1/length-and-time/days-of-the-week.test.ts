// Every question about the days of the week, worked out again from its own words: the right day is
// the only right answer, no hint names it, and a question never speaks of two days that could mean
// two answers.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import type { Grade1Item } from '../grade1-item';
import { renderGrade1Prompt } from '../grade1-words';
import { daysOfTheWeek } from './days-of-the-week';

const TIERS = [1, 2, 3] as const;
const SEEDS = Array.from({ length: 600 }, (_, i) => i + 1);
const items = TIERS.flatMap((tier) =>
  SEEDS.map((seed) => ({ tier, seed, item: daysOfTheWeek(mulberry32(seed), tier) })),
);
const byKey = (...keys: string[]) => items.filter(({ item }) => keys.includes(item.story.key));

/** The place in the week of the day a parameter names; Monday is 0. */
const placeOf = (value: unknown): number => Number(/^w:day(\d)$/.exec(String(value))?.[1] ?? NaN);
const dayNamed = (item: Grade1Item, name = 'day') => placeOf(item.story.params?.[name]);
const options = (item: Grade1Item) => {
  const [step] = item.steps;
  if (step?.kind !== 'choice') throw new Error(`${item.story.key} is no choice`);
  return step.options;
};
const rightLabel = (item: Grade1Item) => options(item).find((o) => o.correct)?.label.key;

/** How far the day asked for lies from the one the sentence names. */
const AWAY: Readonly<Record<string, number>> = {
  tomorrowIsWhat: 1,
  yesterdayWasWhat: -1,
  todayBeforeTomorrow: -1,
  todayAfterYesterday: 1,
  rightAfter: 1,
  rightBefore: -1,
  between: 1,
  dayAfterTomorrow: 2,
  dayBeforeYesterday: -2,
};

afterEach(() => setLanguage('vi'));

describe('the days of the week', () => {
  it('asks for the day that lies as far away as the sentence says', () => {
    for (const { item, tier, seed } of byKey(...Object.keys(AWAY), 'inDays')) {
      const away = AWAY[item.story.key] ?? Number(item.story.params?.n);
      const right = (dayNamed(item) + away + 7) % 7;
      expect(rightLabel(item), `tier ${tier} seed ${seed}`).toBe(`pickDay${right}`);
    }
  });

  it('offers three different days', () => {
    for (const { item } of byKey(...Object.keys(AWAY), 'inDays')) {
      const keys = options(item).map((o) => o.label.key);
      expect(keys).toHaveLength(3);
      expect(new Set(keys).size).toBe(3);
      for (const key of keys) expect(key).toMatch(/^pickDay[0-6]$/);
    }
  });

  it('knows yesterday from tomorrow', () => {
    const asked = byKey('yesterdayOrTomorrow');
    expect(asked.length).toBeGreaterThan(20);
    for (const { item } of asked) {
      const away = (dayNamed(item, 'to') - dayNamed(item) + 7) % 7;
      expect([1, 6]).toContain(away);
      expect(rightLabel(item)).toBe(away === 1 ? 'tomorrow' : 'yesterday');
      expect(options(item).map((o) => o.label.key)).toEqual(['yesterday', 'today', 'tomorrow']);
    }
  });

  it('counts the days until a day later in the same week', () => {
    const asked = byKey('daysUntil');
    expect(asked.length).toBeGreaterThan(50);
    for (const { item } of asked) {
      const [step] = item.steps;
      const until = dayNamed(item, 'to') - dayNamed(item);
      expect(until).toBeGreaterThan(0);
      expect(step).toMatchObject({ kind: 'number', answer: until });
    }
  });

  it('puts only one day between two others, and never across the end of the week', () => {
    for (const { item } of byKey('between')) expect(dayNamed(item, 'to') - dayNamed(item)).toBe(2);
  });

  it('keeps longer ways for the children who know the shorter ones', () => {
    const keysOf = (tier: number) =>
      new Set(items.filter((i) => i.tier === tier).map(({ item }) => item.story.key));
    for (const key of ['dayAfterTomorrow', 'dayBeforeYesterday', 'inDays', 'daysUntil'])
      expect(keysOf(1).has(key), key).toBe(false);
    for (const key of ['tomorrowIsWhat', 'yesterdayOrTomorrow', 'between'])
      expect(keysOf(3).has(key), key).toBe(false);
    for (const { item, tier } of byKey('inDays'))
      expect(Number(item.story.params?.n)).toBeLessThanOrEqual(tier === 2 ? 3 : 7);
  });

  it('meets every question of the first tier evenly, some sixty of them', () => {
    const first = items.filter((i) => i.tier === 1).map(({ item }) => itemFingerprint(item));
    expect(new Set(first).size).toBeGreaterThanOrEqual(58);
  });

  it('never names the day that is asked for in a hint, unless the question names it', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const { item, tier, seed } of items) {
        const [step] = item.steps;
        if (step?.kind !== 'choice') continue;
        const right = renderGrade1Prompt(
          step.options.find((o) => o.correct)?.label ?? { key: '' },
        ).toLowerCase();
        if (renderGrade1Prompt(item.story).toLowerCase().includes(right)) continue;
        for (const hint of item.hints.flat())
          expect(renderGrade1Prompt(hint).toLowerCase(), `${tier} ${seed}`).not.toContain(right);
      }
    }
  });

  it('says how the row goes on where the way leads over the end of the week', () => {
    for (const { item } of byKey('tomorrowIsWhat', 'todayAfterYesterday', 'rightAfter'))
      expect(item.hints[0]?.[1].key).toBe(dayNamed(item) === 6 ? 'planNewWeek' : 'planOneRight');
    for (const { item } of byKey('yesterdayWasWhat', 'todayBeforeTomorrow', 'rightBefore'))
      expect(item.hints[0]?.[1].key).toBe(dayNamed(item) === 0 ? 'planWeekBefore' : 'planOneLeft');
  });

  it('rings in the picture only the days its own sentence names', () => {
    for (const { item } of items) {
      const named = Object.values(item.story.params ?? {})
        .map(placeOf)
        .filter((place) => !Number.isNaN(place));
      expect(item.scene).toEqual({ kind: 'g1-week-strip', named });
    }
  });
});
