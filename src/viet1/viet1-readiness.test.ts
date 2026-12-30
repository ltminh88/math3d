// Which Vietnamese stages may reach a child: only listed ones, and only written stages are
// listed. A test build may open every written stage.
import { describe, expect, it } from 'vitest';
import {
  anyVietStageReady,
  VIET1_READY_STAGES,
  VIET1_WRITTEN_STAGES,
  vietStageReady,
} from './viet1-readiness';

describe('Vietnamese stages a child may reach', () => {
  it('a stage is ready only when it is listed, and only written stages are listed', () => {
    for (let stage = 1; stage <= 24; stage++) {
      const listed = VIET1_READY_STAGES.includes(stage);
      expect(vietStageReady(stage), `stage ${stage}`).toBe(listed);
      if (listed) expect(VIET1_WRITTEN_STAGES).toContain(stage);
    }
    expect(anyVietStageReady()).toBe(VIET1_READY_STAGES.length > 0);
  });
  it('a test build may open the written stages, a release only the listed ones', () => {
    for (const stage of VIET1_WRITTEN_STAGES) {
      expect(vietStageReady(stage, { mode: 'test', override: true })).toBe(true);
      expect(vietStageReady(stage, { mode: 'production', override: true })).toBe(
        VIET1_READY_STAGES.includes(stage),
      );
    }
    expect(vietStageReady(25, { mode: 'test', override: true })).toBe(false);
  });
});
