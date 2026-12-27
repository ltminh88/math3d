import { describe, expect, it } from 'vitest';
import { anyGrade1StageReady, grade1StageReady, lastReadyGrade1Stage } from './grade1-readiness';
import { GRADE1_READY_STAGES, GRADE1_STAGES } from './grade1-stages';

const written = GRADE1_STAGES.map(({ stage }) => stage);

describe('which stages of grade-1 maths may reach a child', () => {
  it('goes by the list of ready stages in a production build, whatever a page script sets', () => {
    for (const override of [undefined, true, false]) {
      const env = { mode: 'production', override };
      for (const stage of written) {
        expect(grade1StageReady(stage, env), `${override}, stage ${stage}`).toBe(
          GRADE1_READY_STAGES.includes(stage),
        );
      }
    }
  });

  it('lets a test open every written stage, or shut them all', () => {
    const open = { mode: 'test', override: true };
    expect(written.filter((stage) => grade1StageReady(stage, open))).toEqual(written);
    expect(lastReadyGrade1Stage(open)).toBe(written.at(-1));
    const shut = { mode: 'test', override: false };
    expect(written.filter((stage) => grade1StageReady(stage, shut))).toEqual([]);
    expect(anyGrade1StageReady(shut)).toBe(false);
  });

  it('never opens a stage without questions', () => {
    for (const mode of ['test', 'production']) {
      expect(grade1StageReady(64, { mode, override: true }), mode).toBe(false);
    }
  });

  it('lists only stages that have questions', () => {
    expect(GRADE1_READY_STAGES.filter((stage) => !written.includes(stage))).toEqual([]);
  });
});
