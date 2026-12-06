// Blocking realism test for the M5 time stories: 4 skills × 3 tiers × 2000 seeds.
// Each daily-activity story must name a time that fits a grade-3 child's day (the
// windows below are this test's own table, not the generator's), the period word must
// match the time, a class trip and the class's bean planting fall on a school day (no
// holiday, no Giỗ Tổ), and bean seeds sprout 3–10 days after planting. Every M5 story
// key must actually be drawn.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { daysInMonth, weekdayOf } from './calendar-math';
import { timeItemForSkill } from './time-item-for-skill';
import type { TimeItem } from './time-scene-types';
import { renderTimePrompt } from './time-strings';
import { clockOf, correctSequence } from './time-test-oracles';

const SEEDS = 2000;
const TIERS: SkillTier[] = [1, 2, 3];
const at = (h: number, m = 0): number => h * 60 + m;

/** When a child really starts each activity (24 h minutes, inclusive). */
const READ_WINDOWS: Record<string, readonly [number, number]> = {
  readActWake: [at(5, 30), at(6, 45)],
  readActBreakfast: [at(5, 45), at(7)],
  readActSchool: [at(6, 15), at(7, 30)],
  readActBreak: [at(8, 30), at(10)],
  readActLunch: [at(10, 45), at(12)],
  readActHome: [at(16), at(17, 30)],
  readActDinner: [at(17, 45), at(19, 45)],
  readActHomework: [at(18, 45), at(20, 45)],
  readActBed: [at(20, 15), at(21, 45)],
};

/** Activities of the order story, with the times they may happen (24 h, inclusive). */
const DAY_WINDOWS: Record<string, readonly [number, number]> = {
  'i:wake': [at(5, 30), at(6, 30)],
  'i:breakfast': [at(6), at(6, 45)],
  'i:class': [at(6, 45), at(7, 45)],
  'i:break': [at(8, 45), at(9, 45)],
  'i:lunch': [at(10, 45), at(11, 45)],
  'i:nap': [at(11, 30), at(12, 45)],
  'i:afternoon': [at(13, 30), at(14, 30)],
  'i:home': [at(15, 45), at(17)],
  'i:football': [at(16, 30), at(17, 45)],
  'i:bath': [at(17, 15), at(18, 30)],
  'i:dinner': [at(18), at(19, 30)],
  'i:homework': [at(19), at(20, 30)],
  'i:bed': [at(20, 30), at(21, 45)],
};

/** Period words and the 24 h span each may describe. */
const PERIODS: readonly (readonly [string, number, number])[] = [
  ['Buổi sáng', at(5), at(10, 59)],
  ['Buổi trưa', at(10, 45), at(13)],
  ['Buổi chiều', at(13), at(18)],
  ['Buổi tối', at(17, 45), at(22)],
];

/** A class trip: no summer, no school-year start, no Tết months; 30/4 and 1/5 are off. */
const TRIP_MONTHS = [3, 4, 5, 10, 11, 12];
const DAYS_OFF = ['30/4', '1/5'];
/** Giỗ Tổ Hùng Vương (a day off) in the calendar years 2024–2027. */
const DATED_DAYS_OFF = ['18/4/2024', '7/4/2025', '26/4/2026', '16/4/2027'];

/** The class is at school that day: trip months, Monday–Friday, not a day off. */
function expectSchoolDay(y: number, m: number, d: number, where: string): void {
  expect(TRIP_MONTHS, where).toContain(m);
  expect(DAYS_OFF, where).not.toContain(`${d}/${m}`);
  expect(DATED_DAYS_OFF, where).not.toContain(`${d}/${m}/${y}`);
  const wd = weekdayOf(y, m, d);
  expect(wd >= 1 && wd <= 5, where).toBe(true);
}
const inside = (t: number, [lo, hi]: readonly [number, number]) => t >= lo && t <= hi;
const toMin = (s: string | number | undefined): number => {
  const [h, m] = String(s).split(':');
  return Number(h) * 60 + Number(m);
};
const num = (v: string | number | undefined): number => Number(v);

function checkClockActivity(item: TimeItem, tier: SkillTier, text: string): void {
  const where = `${item.story.key} t${tier}: ${text}`;
  const win = READ_WINDOWS[item.story.key];
  expect(win, where).toBeDefined();
  const { h, m } = clockOf(item);
  const face = (h % 12) * 60 + m;
  const t = [face, face + 720].find((x) => inside(x, win ?? [0, 0]));
  expect(t, where).toBeDefined();
  if (tier === 1) expect(m % 5, where).toBe(0);
  const period = PERIODS.find(([word]) => text.startsWith(word));
  if (period) expect(inside(t ?? -1, [period[1], period[2]]), where).toBe(true);
}

function checkDayOrder(item: TimeItem, tier: SkillTier, text: string): void {
  const where = `orderDayStory t${tier}: ${text}`;
  const p = item.story.params ?? {};
  const acts = [p.x, p.y, p.z].map(String);
  const times = [p.a, p.b, p.c].map(toMin);
  expect(new Set(acts).size, where).toBe(3);
  acts.forEach((act, k) => {
    const win = DAY_WINDOWS[act];
    expect(win, `${where} (${act})`).toBeDefined();
    expect(inside(times[k] as number, win ?? [0, 0]), `${where} (${act})`).toBe(true);
    if (tier === 1) expect((times[k] as number) % 60, where).toBe(0);
  });
  expect(correctSequence(item), where).toEqual([...times].sort((x, y) => x - y));
}

function checkCalendar(item: TimeItem, tier: SkillTier, text: string): void {
  const where = `${item.story.key} t${tier}: ${text}`;
  const p = item.story.params ?? {};
  const ask = item.steps[0]?.prompt.params ?? {};
  const y = num(p.y);
  const m = num(p.m);
  if (item.story.key === 'weekdayTripStory') expectSchoolDay(y, m, num(ask.d), where);
  if (item.story.key === 'weekdayBirthdayStory')
    expect(num(ask.d), where).toBeLessThanOrEqual(daysInMonth(y, m));
  if (item.story.key === 'betweenSproutStory') {
    const gap = num(ask.d2) - num(ask.d1);
    expect(gap >= 3 && gap <= 10, where).toBe(true);
    // The class plants the beans: the planting day is a school day.
    expectSchoolDay(y, m, num(ask.d1), where);
  }
  if (item.story.key === 'betweenBirthdayStory')
    expect(num(ask.d2), where).toBeGreaterThan(num(ask.d1));
}

const CASES: readonly (readonly [string, readonly string[], typeof checkCalendar])[] = [
  ['clock-read-minute', Object.keys(READ_WINDOWS), checkClockActivity],
  ['times-order-digital', ['orderDayStory'], checkDayOrder],
  ['calendar-weekday', ['weekdayBirthdayStory', 'weekdayTripStory'], checkCalendar],
  ['calendar-days-between', ['betweenBirthdayStory', 'betweenSproutStory'], checkCalendar],
];

describe('M5 time story realism', () => {
  for (const [skillId, keys, check] of CASES)
    for (const tier of TIERS)
      it(`${skillId} tier ${tier}: ${SEEDS} seeds`, { timeout: 20000 }, () => {
        setLanguage('vi');
        const seen = new Map<string, number>();
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = timeItemForSkill(skillId, mulberry32(seed), tier);
          if (!keys.includes(item.story.key)) continue;
          seen.set(item.story.key, (seen.get(item.story.key) ?? 0) + 1);
          const text = renderTimePrompt(item.story);
          expect(text, skillId).not.toMatch(/còn lại 0/);
          check(item, tier, text);
        }
        // Every new story is drawn often enough that the checks are not vacuous.
        const total = [...seen.values()].reduce((a, b) => a + b, 0);
        expect(total, `${skillId} t${tier} story items`).toBeGreaterThanOrEqual(300);
        for (const key of keys)
          expect(seen.get(key) ?? 0, `${skillId} t${tier} ${key}`).toBeGreaterThanOrEqual(30);
      });
});
