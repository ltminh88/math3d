// Stages 1–4 are written but closed: no Vietnamese stage reaches a child in this PR, so the
// third subject button does not stand on the page yet.
import { describe, expect, it } from 'vitest';
import { anyVietStageReady, VIET1_READY_STAGES, vietStageReady } from './viet1-readiness';

describe('Vietnamese stages stay closed', () => {
  it('no stage is ready', () => {
    expect(VIET1_READY_STAGES).toEqual([]);
    expect(anyVietStageReady()).toBe(false);
    for (const stage of [1, 2, 3, 4]) expect(vietStageReady(stage)).toBe(false);
  });
  it('a test build may open the written stages', () => {
    expect(vietStageReady(1, { mode: 'test', override: true })).toBe(true);
    expect(vietStageReady(5, { mode: 'test', override: true })).toBe(false);
    expect(vietStageReady(1, { mode: 'production', override: true })).toBe(false);
  });
});
