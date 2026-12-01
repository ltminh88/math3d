// R221: the stored reward-week record — old bare numbers and new { week, rewardId, at }.
import { describe, expect, it } from 'vitest';
import { mergeRewardWeekRecords, parseRewardWeekRecord } from './save-schema';

describe('parseRewardWeekRecord', () => {
  it('accepts the old bare week number', () => {
    expect(parseRewardWeekRecord(20423)).toEqual({ week: 20423 });
  });

  it('accepts the full new record', () => {
    expect(
      parseRewardWeekRecord({ week: 20423, rewardId: 'reward-gift-20k', at: 1796000000000 }),
    ).toEqual({ week: 20423, rewardId: 'reward-gift-20k', at: 1796000000000 });
  });

  it('drops bad detail but keeps a good week', () => {
    expect(parseRewardWeekRecord({ week: 20423, rewardId: '', at: -1 })).toEqual({
      week: 20423,
    });
  });

  it('rejects anything without a good week', () => {
    expect(parseRewardWeekRecord(undefined)).toBeUndefined();
    expect(parseRewardWeekRecord('20423')).toBeUndefined();
    expect(parseRewardWeekRecord({ week: -1 })).toBeUndefined();
    expect(parseRewardWeekRecord({ week: 1.5 })).toBeUndefined();
    expect(parseRewardWeekRecord({ rewardId: 'reward-gift-20k' })).toBeUndefined();
    expect(parseRewardWeekRecord(null)).toBeUndefined();
  });
});

describe('mergeRewardWeekRecords', () => {
  it('takes the later week, keeps the older detail on a tie', () => {
    const old = { week: 100, rewardId: 'reward-gift-20k', at: 1 };
    expect(mergeRewardWeekRecords(old, { week: 95 })).toBe(old);
    expect(mergeRewardWeekRecords(old, { week: 100 })).toBe(old);
    expect(mergeRewardWeekRecords(old, { week: 105 })).toEqual({ week: 105 });
    expect(mergeRewardWeekRecords(undefined, { week: 105 })).toEqual({ week: 105 });
    expect(mergeRewardWeekRecords(old, undefined)).toBe(old);
    expect(mergeRewardWeekRecords(undefined, undefined)).toBeUndefined();
  });
});
