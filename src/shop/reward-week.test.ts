import { describe, expect, it } from 'vitest';
import { daysUntilNextWeek, weekStartDayNumber } from './reward-week';

// 2026-11-29 is a Sunday, 2026-11-30 a Monday, 2026-12-07 the next Monday.
const at = (y: number, m: number, d: number, h = 12): number => new Date(y, m - 1, d, h).getTime();

describe('reward week (Mon–Sun, device local time)', () => {
  it('every day of one week shares the same Monday', () => {
    const monday = weekStartDayNumber(at(2026, 11, 30));
    expect(weekStartDayNumber(at(2026, 12, 6))).toBe(monday);
    expect(weekStartDayNumber(at(2026, 12, 5, 23))).toBe(monday);
    // The Sunday before starts a new week on Monday: it belongs to the previous week.
    expect(weekStartDayNumber(at(2026, 11, 29))).not.toBe(monday);
    expect(weekStartDayNumber(at(2026, 12, 7))).not.toBe(monday);
  });

  it('counts the days left until next Monday', () => {
    expect(daysUntilNextWeek(at(2026, 11, 30))).toBe(7);
    expect(daysUntilNextWeek(at(2026, 12, 1))).toBe(6);
    expect(daysUntilNextWeek(at(2026, 12, 6))).toBe(1);
    expect(daysUntilNextWeek(at(2026, 11, 29))).toBe(1);
  });
});
