// Grade-3 Vietnamese as a level without a gate: for the older child alone, and open where its
// stages are ready.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ ready: [] as number[] }));
vi.mock('../../viet3/viet3-readiness', () => ({
  viet3StageReady: (stage: number) => h.ready.includes(stage),
}));

const { homeLevel, leaveLabelOf, levelNameOf } = await import('../shared/home-levels');
const { stageStatus } = await import('../shared/level-stages');
const { stageProgressFor } = await import('../shared/stage-progress-for');

const level = homeLevel('viet3');
const statusOf = (stage: number, stageStars: number[] = []) => {
  if (!level) throw new Error('grade-3 Vietnamese is not among the levels');
  return stageStatus(stageProgressFor(level.definition, { viet3: { stageStars } }), stage);
};

beforeEach(() => {
  h.ready = [1, 2, 3, 4, 5, 6];
});

describe('grade-3 Vietnamese', () => {
  it('is for the grade-3 child alone', () => {
    expect([level?.allowed('grade3'), level?.allowed('grade1')]).toEqual([true, false]);
  });

  it('has its own name, and leads back to the page of its stages', () => {
    expect(levelNameOf('viet3')).toBe('Tiếng Việt lớp 3');
    expect(leaveLabelOf('viet3')).toBe('Về các chặng');
  });

  it('asks eight questions in a run, over eighteen stages', () => {
    expect([level?.definition.rounds, level?.definition.stages]).toEqual([8, 18]);
  });

  it('opens the first stage of every block from the start, and the next ones with a star', () => {
    expect([1, 5].map((stage) => statusOf(stage))).toEqual(['open', 'open']);
    expect([2, 3, 6].map((stage) => statusOf(stage))).toEqual(['locked', 'locked', 'locked']);
    expect(statusOf(2, [1])).toBe('open');
  });

  it('keeps a stage shut that is not ready, and passes over it for the next one', () => {
    h.ready = [1, 3];
    expect(statusOf(2, [3])).toBe('locked');
    expect(statusOf(3, [1])).toBe('open');
    expect(level?.definition.stageLockedHint?.(3)).toBe('Chơi xong chặng 1 là mở chặng này nhé!');
  });
});
