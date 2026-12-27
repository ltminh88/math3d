// What stats of grade-1 maths do to the lists that walk over a child's skills: nothing. The parent's
// rows, the stickers and the lessons are made from lists of their own, so there is never a row whose
// title is a key, nor a sticker nobody has drawn.
import { afterEach, describe, expect, it } from 'vitest';
import { GRADE1_ENTRIES } from '../grade1/grade1-skill-entries';
import { setLanguage } from '../i18n/i18n';
import type { FactStat } from '../learning/learning-types';
import { newFactStat } from '../learning/leitner-box';
import { focusReviewLesson, nextLesson } from '../learning/lesson-progress';
import { progressRows } from '../learning/progress-view-model';
import { createEarningTracker, deriveStickers } from '../learning/sticker-book';
import { progressViewHtml } from './progress-view';

const stat = (box: number, over: Partial<FactStat> = {}): FactStat => ({
  ...newFactStat(),
  attempts: 9,
  correct: 5,
  box,
  recent: 0b0101,
  recentCount: 4,
  lastSeenSession: 2,
  ...over,
});
const OTHERS = {
  'mul:3x4': stat(5),
  'sk:add-sub-1000': stat(1, { bugs: ['forgot-carry', 'forgot-carry'] }),
  'sk:meas-len-convert': stat(3),
  'sk:en-letters-a-d': stat(5),
};
const WITH_MATHS = {
  ...Object.fromEntries(
    GRADE1_ENTRIES.map(({ id }, i) => [`sk:${id}`, stat((i % 2) * 4 + 1, { bugs: ['near-miss'] })]),
  ),
  ...OTHERS,
};

afterEach(() => setLanguage('vi'));

describe('stats of grade-1 maths in the lists of skills', () => {
  it.each(['vi', 'en'] as const)('add no row to the parent’s view (%s)', (language) => {
    setLanguage(language);
    expect(progressRows(WITH_MATHS)).toEqual(progressRows(OTHERS));
    const html = progressViewHtml(progressRows(WITH_MATHS));
    expect(html).toContain('progress-row');
    expect(html).not.toMatch(/g1-|undefined|sk:/);
  });

  it('add no sticker, earned or not, and announce none', () => {
    expect(deriveStickers(WITH_MATHS)).toEqual(deriveStickers(OTHERS));
    const tracker = createEarningTracker();
    tracker.noteBaseline(OTHERS);
    const mastered = GRADE1_ENTRIES.map(({ id }) => [`sk:${id}`, stat(5)]);
    expect(tracker.check({ ...OTHERS, ...Object.fromEntries(mastered) })).toEqual([]);
  });

  it('leave the next lesson where it was', () => {
    expect(nextLesson(WITH_MATHS)).toBe(nextLesson(OTHERS));
    expect(focusReviewLesson(WITH_MATHS)).toBe(focusReviewLesson(OTHERS));
  });
});
