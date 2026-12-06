// M5 second situations of the time skills: each new story reads back as a whole
// Vietnamese sentence, carries the right answer, and its wrong options differ from it.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { weekdayOf } from './calendar-math';
import { timeItemForSkill } from './time-item-for-skill';
import type { TimeItem } from './time-scene-types';
import { renderTimePrompt } from './time-strings';
import { calendarOf, clockOf, correctSequence, faceMinutes, stepValue } from './time-test-oracles';

afterEach(() => setLanguage('vi'));

/** The first item of a skill and tier whose story key passes `want`. */
function firstWith(skillId: string, tier: SkillTier, want: (key: string) => boolean): TimeItem {
  for (let seed = 0; seed < 500; seed++) {
    const item = timeItemForSkill(skillId, mulberry32(seed), tier);
    if (want(item.story.key)) return item;
  }
  throw new Error(`${skillId} t${tier}: no matching story`);
}

const wrongValues = (item: TimeItem): number[] => {
  const step = item.steps[0];
  if (step?.kind !== 'choice') return [];
  return step.options
    .filter((o) => !o.correct)
    .map((o) => stepValue({ ...step, options: [{ ...o, correct: true }] }));
};

describe('M5 time situations', () => {
  it('reads back the new stories as whole Vietnamese sentences', () => {
    const r = (key: string, params?: Record<string, string | number>) =>
      renderTimePrompt(params ? { key, params } : { key });
    expect(r('readActBed')).toBe(
      'Buổi tối, Minh lên giường đi ngủ lúc đồng hồ chỉ như hình bên. Hỏi Minh đi ngủ lúc mấy giờ?',
    );
    expect(
      r('orderDayStory', {
        x: 'i:lunch',
        a: '11:05',
        y: 'i:wake',
        b: '6:00',
        z: 'i:bed',
        c: '21:10',
      }),
    ).toBe('Hôm nay Lan ăn trưa lúc 11:05, thức dậy lúc 6:00 và đi ngủ lúc 21:10.');
    expect(r('weekdayTripStory', { d: 14, m: 10, y: 2025 })).toBe(
      'Lớp 3A đi tham quan vào ngày 14 tháng 10 năm 2025. Xem tờ lịch tháng đó.',
    );
    expect(r('betweenSproutStory', { d1: 3, d2: 9, m: 4, y: 2026 })).toBe(
      'Ngày 3 tháng 4 năm 2026, lớp em gieo hạt đậu vào chậu. Đến ngày 9 tháng 4, hạt đậu nảy mầm.',
    );
    setLanguage('en');
    expect(
      r('orderDayStory', {
        x: 'i:bath',
        a: '17:45',
        y: 'i:dinner',
        b: '18:30',
        z: 'i:bed',
        c: '21:00',
      }),
    ).toBe('Today Lan has a bath at 17:45, has dinner at 18:30 and goes to bed at 21:00.');
  });

  for (const tier of [1, 2, 3] as SkillTier[]) {
    it(`clock-read-minute t${tier}: the activity clock answers its own face`, () => {
      const item = firstWith('clock-read-minute', tier, (k) => k.startsWith('readAct'));
      const { h, m } = clockOf(item);
      expect(item.steps[0]?.prompt.key).toBe('askActivityClock');
      expect(stepValue(item.steps[0])).toBe(faceMinutes(h, m));
      expect(wrongValues(item)).not.toContain(faceMinutes(h, m));
    });

    it(`times-order-digital t${tier}: the day story sorts the times of the day`, () => {
      const item = firstWith('times-order-digital', tier, (k) => k === 'orderDayStory');
      const p = item.story.params ?? {};
      const times = [p.a, p.b, p.c].map((t) => {
        const [hh, mm] = String(t).split(':');
        return Number(hh) * 60 + Number(mm);
      });
      expect(item.steps[0]?.prompt.key).toBe('askOrderDay');
      expect(correctSequence(item)).toEqual([...times].sort((x, y) => x - y));
    });

    it(`calendar-weekday t${tier}: birthday and trip answer the real weekday`, () => {
      for (const key of ['weekdayBirthdayStory', 'weekdayTripStory']) {
        const item = firstWith('calendar-weekday', tier, (k) => k === key);
        const s = calendarOf(item);
        const d = Number(item.steps[0]?.prompt.params?.d);
        expect(Number(item.story.params?.d)).toBe(d);
        expect(stepValue(item.steps[0])).toBe(weekdayOf(s.year, s.month, d));
        expect(wrongValues(item)).not.toContain(weekdayOf(s.year, s.month, d));
      }
    });

    it(`calendar-days-between t${tier}: countdown and sprouting count d2 − d1`, () => {
      for (const key of ['betweenBirthdayStory', 'betweenSproutStory']) {
        const item = firstWith('calendar-days-between', tier, (k) => k === key);
        const ask = item.steps[0]?.prompt.params ?? {};
        const diff = Number(ask.d2) - Number(ask.d1);
        expect(Number(item.story.params?.d1)).toBe(Number(ask.d1));
        expect(stepValue(item.steps[0])).toBe(diff);
        expect(wrongValues(item)).not.toContain(diff);
        expect(wrongValues(item)).toContain(diff + 1);
      }
    });
  }
});
