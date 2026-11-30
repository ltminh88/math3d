import { describe, expect, it } from 'vitest';
import { nextStage, type StageProgress, stageStatus, stagesCompleted } from './level-stages';

describe('level stages', () => {
  const fresh = (stages = 6): StageProgress => ({ stages, stageStars: [] });
  const done1 = (stages = 6): StageProgress => ({ stages, stageStars: [2] });

  it('a fresh level has stage 1 open and the rest locked', () => {
    const p = fresh();
    expect(stageStatus(p, 1)).toBe('open');
    expect(stageStatus(p, 2)).toBe('locked');
    expect(stageStatus(p, 6)).toBe('locked');
    expect(nextStage(p)).toBe(1);
    expect(stagesCompleted(p)).toBe(0);
  });

  it('stage 1 done opens stage 2 only', () => {
    const p = done1();
    expect(stageStatus(p, 1)).toBe('completed');
    expect(stageStatus(p, 2)).toBe('open');
    expect(stageStatus(p, 3)).toBe('locked');
    expect(nextStage(p)).toBe(2);
    expect(stagesCompleted(p)).toBe(1);
  });

  it('a gap can never open the stage after it', () => {
    // Not reachable from real play (stages open in order), but the helper must not
    // let stage 3 open when stage 2 has 0 stars even if stage 1 is done.
    const p: StageProgress = { stages: 6, stageStars: [3, 0] };
    expect(stageStatus(p, 3)).toBe('locked');
    expect(nextStage(p)).toBe(2);
  });

  it('all stages done replays the last one', () => {
    const p: StageProgress = { stages: 5, stageStars: [1, 2, 3, 1, 2] };
    expect(stageStatus(p, 5)).toBe('completed');
    expect(nextStage(p)).toBe(5);
    expect(stagesCompleted(p)).toBe(5);
  });

  it('out-of-range stages are locked', () => {
    const p = fresh(1);
    expect(stageStatus(p, 0)).toBe('locked');
    expect(stageStatus(p, 2)).toBe('locked');
    expect(nextStage(p)).toBe(1);
  });

  it('a one-stage level behaves exactly as today', () => {
    const p = fresh(1);
    expect(stageStatus(p, 1)).toBe('open');
    const done: StageProgress = { stages: 1, stageStars: [3] };
    expect(stageStatus(done, 1)).toBe('completed');
    expect(nextStage(done)).toBe(1);
  });
});

describe('appended-stage gate (expansion Phase 0)', () => {
  // The two English books: stages 1–8 keep the 1-star gate, later stages need
  // 2 stars on the previous stage.
  const english = (stageStars: readonly number[]): StageProgress => ({
    stages: 12,
    stageStars,
    legacyStages: 8,
    unlockStars: 2,
  });

  it('1 star on stage 8 opens stage 9 (legacy gate)', () => {
    const p = english([1, 1, 1, 1, 1, 1, 1, 1]);
    expect(stageStatus(p, 9)).toBe('open');
    expect(nextStage(p)).toBe(9);
  });

  it('1 star on stage 9 keeps stage 10 locked (new gate needs 2)', () => {
    const p = english([1, 1, 1, 1, 1, 1, 1, 1, 1]);
    expect(stageStatus(p, 10)).toBe('locked');
    expect(nextStage(p)).toBe(10);
  });

  it('2 stars on stage 9 open stage 10', () => {
    const p = english([1, 1, 1, 1, 1, 1, 1, 1, 2]);
    expect(stageStatus(p, 10)).toBe('open');
  });

  it('grandfather: a starred later stage stays open even with 1 star behind it', () => {
    // Stage 12 earned a star before the gate tightened (or via a save code);
    // stage 11 has only 1 star, which would not open 12 under the new gate.
    const p = english([1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1]);
    expect(stageStatus(p, 12)).toBe('completed');
    expect(stagesCompleted(p)).toBe(12);
  });

  it('a math level without gate fields behaves exactly as today', () => {
    const p: StageProgress = { stages: 6, stageStars: [2, 1] };
    expect(stageStatus(p, 3)).toBe('open');
    expect(stageStatus(p, 4)).toBe('locked');
    expect(nextStage(p)).toBe(3);
  });
});
