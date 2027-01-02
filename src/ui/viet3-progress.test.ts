// The parent's grade-3 Vietnamese part of the progress tab: nothing at all while no
// block has been met, so the tab is character for character the one it was; a row per
// block met, with the block's name, the stages passed and the last first tries.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { newFactStat } from '../learning/leitner-box';
import { viet3Progress } from '../learning/viet3-progress';
import { progressViewHtml } from './progress-view';
import { viet3ProgressHtml } from './viet3-progress';

describe('viet3ProgressHtml', () => {
  it('adds nothing before any block is met', () => {
    setLanguage('vi');
    const rows = viet3Progress({ stageStars: [], factStats: {}, readyStages: [1, 2, 3, 4] });
    expect(rows).toEqual([]);
    expect(progressViewHtml([]) + viet3ProgressHtml(rows)).toBe(progressViewHtml([]));
  });

  it('shows a met block under its own heading, in both languages', () => {
    const rows = viet3Progress({
      stageStars: [3, 0, 2, 1],
      readyStages: [1, 2, 3, 4],
      factStats: {
        'sk:viet3-stage2': {
          ...newFactStat(),
          attempts: 9,
          correct: 5,
          box: 2,
          lastSeenAt: 3000,
          lastSeenSession: 4,
          recent: 0b1011,
          recentCount: 4,
        },
      },
    });
    expect(rows).toEqual([{ block: 1, passed: 3, stages: 4, recent: { tried: 4, correct: 3 } }]);
    setLanguage('vi');
    const vi = viet3ProgressHtml(rows);
    expect(vi).toContain('Tiếng Việt');
    expect(vi).toContain('Truyện, từ và câu');
    expect(vi).toContain('Đã qua 3/4 chặng');
    expect(vi).toContain('4 câu gần nhất: đúng ngay lần đầu 3 câu');
    expect(vi).toContain('data-subject="viet3"');
    setLanguage('en');
    const en = viet3ProgressHtml(rows);
    expect(en).toContain('Vietnamese');
    expect(en).toContain('3 of 4 stages passed');
    setLanguage('vi');
  });
});
