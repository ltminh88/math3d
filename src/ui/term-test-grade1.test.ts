// The grade-1 term test starts through the shared run with its own slots,
// scope and stage review; the speaker is unlocked inside the tap, and a
// shapes block that is not ready yet never starts a test without shapes.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GRADE1_TERM_TEST_SLOTS } from '../learning/term-test-grade1-slots';
import type { StartTermTestOptions } from './term-test-run';

const h = vi.hoisted(() => ({
  unlock: vi.fn(),
  started: [] as StartTermTestOptions[],
  ready25: true,
  stars: [] as number[],
  closedDialog: 0,
}));
vi.mock('./dialog', () => ({
  closeDialog: () => h.closedDialog++,
}));
vi.mock('../grade1/grade1-readiness', () => ({
  grade1StageReady: (stage: number) => stage !== 25 || h.ready25,
}));
vi.mock('./kit/question-voice', () => ({ unlockQuestionVoice: h.unlock }));
vi.mock('./progress-sync', () => ({
  connectedStore: () => ({
    getSnapshot: () => ({
      profile: { id: 'kid-1' },
      factStats: { 'sk:g1-count-to-5': { attempts: 3 } },
      levelProgress: { math1: { stageStars: h.stars } },
    }),
  }),
}));
vi.mock('./term-test-run', () => ({
  startTermTest: (opts: StartTermTestOptions) => h.started.push(opts),
}));

const { startGrade1TermTest } = await import('./term-test-grade1');

beforeEach(() => {
  h.unlock.mockClear();
  h.started = [];
  h.ready25 = true;
  h.stars = [];
  h.closedDialog = 0;
});

describe('startGrade1TermTest', () => {
  it('unlocks the speaker and starts the shared run as a stage test', () => {
    const entered: number[] = [];
    startGrade1TermTest(
      (stage) => entered.push(stage),
      () => {},
    );
    expect(h.unlock).toHaveBeenCalledTimes(1);
    expect(h.started).toHaveLength(1);
    const opts = h.started[0] as StartTermTestOptions;
    expect(opts.slots).toBe(GRADE1_TERM_TEST_SLOTS);
    expect(opts.scope).toBe('kid-1:term-test-grade1');
    expect(opts.kind).toBe('stage');
    expect(Number.isInteger(opts.seed)).toBe(true);
  });

  it('reviews in the missed skill stage, stepping back while locked', () => {
    startGrade1TermTest(
      () => {},
      () => {},
    );
    const opts = h.started[0] as StartTermTestOptions;
    expect(opts.resolveReview('g1-where-is-it')).toBe(22);
    expect(opts.resolveReview('g1-picture-story')).toBe(7);
    h.stars = [1, 1, 1, 1, 1];
    expect(opts.resolveReview('g1-number-sequence')).toBe(6);
  });

  it('passes review and close through to the home page', () => {
    const entered: number[] = [];
    let closed = 0;
    startGrade1TermTest(
      (stage) => entered.push(stage),
      () => closed++,
    );
    const opts = h.started[0] as StartTermTestOptions;
    opts.onReview(11);
    expect(h.closedDialog).toBe(1);
    expect(entered).toEqual([11]);
    expect(closed).toBe(0);
    opts.onClose();
    expect(closed).toBe(1);
  });

  it('never starts while stage 25 is not ready', () => {
    h.ready25 = false;
    startGrade1TermTest(
      () => {},
      () => {},
    );
    expect(h.started).toEqual([]);
    expect(h.unlock).not.toHaveBeenCalled();
  });
});
