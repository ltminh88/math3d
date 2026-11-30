// Quick-check finish screen tests (boost, Phase 5B): focus skills from
// weakScore, strongest first, at most 3; no-focus line when none reads weak.
import { describe, expect, it } from 'vitest';
import type { FactKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { quickCheckFinishHtml, quickCheckFocusSkills } from './quick-check-finish';

const stat = (partial: Partial<FactStat>): FactStat => ({
  attempts: 0,
  correct: 0,
  totalMs: 0,
  box: 1,
  lastSeenSession: 0,
  lastSeenAt: 0,
  streak: 0,
  fluent: false,
  errs: [],
  ...partial,
});

const stats = (
  partial: Partial<Record<FactKey, FactStat | undefined>>,
): Readonly<Record<FactKey, FactStat | undefined>> => partial;

describe('quickCheckFocusSkills', () => {
  it('lists weak probed skills strongest first, at most 3', () => {
    expect(
      quickCheckFocusSkills(
        stats({
          'sk:add-sub-bug-choice': stat({ attempts: 1, correct: 0 }),
          'sk:meas-len-convert': stat({
            attempts: 5,
            correct: 5,
            recent: 0b11111,
            recentCount: 5,
          }),
          'sk:meas-len-convert-far': stat({
            attempts: 3,
            correct: 1,
            recent: 0b001,
            recentCount: 3,
          }),
          'sk:meas-len-mixed': stat({
            attempts: 4,
            correct: 2,
            recent: 0b0101,
            recentCount: 4,
          }),
        }),
      ),
    ).toEqual(['add-sub-bug-choice', 'meas-len-convert-far', 'meas-len-mixed']);
  });

  it('empty when no probed skill reads weak', () => {
    expect(
      quickCheckFocusSkills(
        stats({
          'sk:add-sub-bug-choice': stat({
            attempts: 5,
            correct: 5,
            recent: 0b11111,
            recentCount: 5,
          }),
        }),
      ),
    ).toEqual([]);
  });
});

describe('quickCheckFinishHtml', () => {
  it('names the focus skills, never a score', () => {
    const html = quickCheckFinishHtml(
      stats({ 'sk:add-sub-bug-choice': stat({ attempts: 1, correct: 0 }) }),
    );
    expect(html).toContain('Mình sẽ luyện thêm: cộng, trừ có nhớ');
    expect(html).not.toMatch(/điểm|đúng \d/);
  });

  it('falls back to the no-focus line', () => {
    expect(quickCheckFinishHtml(stats({}))).toContain('Bạn làm tốt lắm!');
  });
});
