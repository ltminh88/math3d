// The part of the day named in a clock question has to go with the hour, the way people say it:
// 1-6 giờ chiều (13:00-18:00), 7-11 giờ tối (19:00-23:00). The generator drew the two apart, so
// "buổi tối, đồng hồ chỉ 1 giờ" wanted 13:00.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { explainWrongAnswer } from '../practice/wrong-answer-explanation';
import { timeItemForSkill } from './time-item-for-skill';
import type { TimeItem } from './time-scene-types';
import { renderTimePrompt } from './time-strings';

const SEEDS = 400;
const items = (id: string, tiers: readonly SkillTier[]): TimeItem[] =>
  tiers.flatMap((tier) =>
    Array.from({ length: SEEDS }, (_, seed) => timeItemForSkill(id, mulberry32(seed + 1), tier)),
  );

const all = [...items('clock-sang-chieu-24h', [1, 2, 3]), ...items('roman-clock-hour', [3])];

/** The hour of the right option, on the 24-hour clock. */
function rightHour(item: TimeItem): number {
  const step = item.steps[0];
  if (step?.kind !== 'choice') throw new Error('expected a choice');
  return Number(step.options.find((o) => o.correct)?.label.params?.h);
}

describe('part of the day in clock questions', () => {
  it('goes with the hour, in both languages', () => {
    for (const [lang, morning, afternoon, evening] of [
      ['vi', 'Buổi sáng', 'Buổi chiều', 'Buổi tối'],
      ['en', 'In the morning', 'In the afternoon', 'In the evening'],
    ] as const) {
      setLanguage(lang);
      for (const item of all) {
        const hour = rightHour(item);
        const part = hour < 12 ? morning : hour <= 18 ? afternoon : evening;
        expect(renderTimePrompt(item.story).startsWith(part), `${hour}: ${item.story.key}`).toBe(
          true,
        );
      }
    }
    setLanguage('vi');
  });

  it('still asks for every hour of the day but 0 and 12', () => {
    const hours = (id: string, tiers: readonly SkillTier[]) =>
      [...new Set(items(id, tiers).map(rightHour))].sort((a, b) => a - b);
    const pm = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
    expect(hours('clock-sang-chieu-24h', [1])).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, ...pm]);
    expect(hours('roman-clock-hour', [3])).toEqual(pm);
  });

  it('a forgotten 12 is explained with the same part of the day', () => {
    let checked = 0;
    for (const item of all) {
      const step = item.steps[0];
      if (step?.kind !== 'choice') continue;
      const wrong = step.options.find((o) => o.misconception === 'am-pm-12h');
      if (!wrong) continue;
      checked += 1;
      const said = explainWrongAnswer({
        skillId: item.skillId,
        tier: 1,
        item,
        stepIndex: 0,
        answer: wrong.id,
        missNumber: 1,
      });
      expect(said?.key).toBe(
        rightHour(item) <= 18 ? 'clockWrongPeriodAfternoon' : 'clockWrongPeriodEvening',
      );
    }
    expect(checked).toBeGreaterThan(200);
  });
});
