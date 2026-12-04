import { describe, expect, it } from 'vitest';
import { nextStage, stageStatus, stagesCompleted } from './level-stages';
import { stageProgressFor } from './stage-progress-for';

const sequential = { id: 'look', stages: 6, legacyStages: 2, unlockStars: 2 } as const;
const byOtherLevel = {
  id: 'wb',
  stages: 4,
  stagePrereq: (stage: number, levels: Parameters<typeof stageProgressFor>[1]) =>
    (levels.src?.stageStars[stage - 1] ?? 0) >= 2,
} as const;

describe('stageProgressFor', () => {
  it('reads the level stars and gate fields from the definition', () => {
    const progress = stageProgressFor(sequential, { look: { stageStars: [1, 1, 1] } });
    expect(progress).toEqual({ stages: 6, stageStars: [1, 1, 1], legacyStages: 2, unlockStars: 2 });
    expect(stageStatus(progress, 4)).toBe('locked');
    expect(nextStage(progress)).toBe(4);
  });

  it('a level with no progress yet has empty stars', () => {
    expect(stageProgressFor(sequential, {}).stageStars).toEqual([]);
  });

  it('stagePrereq replaces the sequential unlock', () => {
    const progress = stageProgressFor(byOtherLevel, { src: { stageStars: [0, 2, 1, 3] } });
    expect(stageStatus(progress, 1)).toBe('locked');
    expect(stageStatus(progress, 2)).toBe('open');
    expect(stageStatus(progress, 3)).toBe('locked');
    expect(stageStatus(progress, 4)).toBe('open');
    expect(stageStatus(progress, 5)).toBe('locked');
  });

  it('a stage with stars stays open when its prereq is no longer met', () => {
    const progress = stageProgressFor(byOtherLevel, {
      src: { stageStars: [] },
      wb: { stageStars: [0, 0, 1] },
    });
    expect(stageStatus(progress, 3)).toBe('completed');
    expect(stagesCompleted(progress)).toBe(1);
  });

  it('nextStage is the first open stage without stars', () => {
    const progress = stageProgressFor(byOtherLevel, {
      src: { stageStars: [0, 2, 0, 2] },
      wb: { stageStars: [0, 3] },
    });
    expect(nextStage(progress)).toBe(4);
  });

  it('nextStage falls back to the first starless stage when none is open', () => {
    const progress = stageProgressFor(byOtherLevel, { src: { stageStars: [] } });
    expect(nextStage(progress)).toBe(1);
  });
});
