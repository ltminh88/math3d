// World map stage list (expansion Phase 2A): grouped replay rows, locked stages
// disabled, the 2-star hint only past the legacy stages.
import { describe, expect, it } from 'vitest';
import { mapStageListHtml } from './map-stage-list';

describe('mapStageListHtml', () => {
  it('lists all 8 stages in one block when done', () => {
    const html = mapStageListHtml({
      levelId: 'island',
      stages: 8,
      stageStars: [2, 2, 2, 2, 2, 2, 2, 2],
    });
    expect(html).toContain('Khối 1 · 8/8 chặng');
    expect(html).toContain('Chặng 1 · 2 sao');
    expect(html).toContain('Chặng 8 · 2 sao');
    expect(html).not.toContain('disabled');
    expect(html).not.toContain('Cần 2 ⭐');
  });

  it('disables locked legacy stages without the 2-star hint', () => {
    const html = mapStageListHtml({
      levelId: 'island',
      stages: 8,
      stageStars: [2, 1],
      legacyStages: 8,
      unlockStars: 2,
    });
    expect(html).toContain('Khối 1 · 2/8 chặng');
    expect(html).toContain('data-replay-stage="3"');
    expect(html).toContain('disabled data-replay-level="island" data-replay-stage="4"');
    expect(html).not.toContain('Cần 2 ⭐');
  });

  it('shows the 2-star hint on a locked stage past the legacy stages', () => {
    const html = mapStageListHtml({
      levelId: 'island',
      stages: 14,
      blockStarts: [1, 9],
      stageStars: [2, 2, 2, 2, 2, 2, 2, 2, 1],
      legacyStages: 8,
      unlockStars: 2,
    });
    expect(html).toContain('Khối 2 · 1/6 chặng');
    expect(html).toContain('disabled data-replay-level="island" data-replay-stage="10"');
    expect(html).toContain('Cần 2 ⭐ ở chặng trước');
    expect(html).toContain('map-stage-block current');
  });

  it('marks the block holding the next stage as current', () => {
    const html = mapStageListHtml({
      levelId: 'field',
      stages: 6,
      stageStars: [2, 2],
    });
    expect(html).toContain('Khối 1 · 2/6 chặng');
    expect(html).toContain('map-stage-block current');
  });
});
