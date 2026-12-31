// The grade-1 Vietnamese term test starts through the shared run with its
// own slots, scope and stage review; it never starts before stages 12 and
// 17 are ready, and its fits keeps every question in its slot's kinds with
// no word asked twice in one test.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { createLastRunItems } from '../learning/last-run-items';
import { mulberry32 } from '../learning/seeded-rng';
import { planTermTest } from '../learning/term-test-plan';
import { VIET1_TERM_TEST_SLOTS } from '../learning/term-test-viet1-slots';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { VietItem } from '../viet1/viet-item';
import { skillPlan } from './skill-item-plan';
import type { StartTermTestOptions } from './term-test-run';

const h = vi.hoisted(() => ({
  unlock: vi.fn(),
  started: [] as StartTermTestOptions[],
  ready: new Set([12, 17]),
  voice: true,
  stars: [] as number[],
  closedDialog: 0,
}));
vi.mock('./dialog', () => ({
  closeDialog: () => h.closedDialog++,
}));
vi.mock('../viet1/viet1-readiness', () => ({
  vietStageReady: (stage: number) => h.ready.has(stage) || stage < 12,
  VIET1_WRITTEN_STAGES: Array.from({ length: 24 }, (_, i) => i + 1),
  anyVietStageReady: () => true,
}));
vi.mock('./kit/question-voice', () => ({
  unlockQuestionVoice: h.unlock,
  questionVoice: () => ({ hasVoice: () => h.voice }),
}));
vi.mock('./progress-sync', () => ({
  connectedStore: () => ({
    getSnapshot: () => ({
      profile: { id: 'kid-1' },
      factStats: { 'sk:viet1-stage1': { attempts: 3 } },
      levelProgress: { viet1: { stageStars: h.stars } },
    }),
  }),
}));
vi.mock('./term-test-run', () => ({
  startTermTest: (opts: StartTermTestOptions) => h.started.push(opts),
}));

const { startViet1TermTest } = await import('./term-test-viet1');

beforeEach(() => {
  h.unlock.mockClear();
  h.started = [];
  h.ready = new Set([12, 17]);
  h.voice = true;
  h.stars = [];
  h.closedDialog = 0;
  setLanguage('vi');
});

function startedOpts(): StartTermTestOptions {
  startViet1TermTest(
    () => {},
    () => {},
  );
  expect(h.started).toHaveLength(1);
  return h.started[0] as StartTermTestOptions;
}

describe('startViet1TermTest', () => {
  it('unlocks the speaker and starts the shared run as a stage test', () => {
    const opts = startedOpts();
    expect(h.unlock).toHaveBeenCalledTimes(1);
    expect(opts.slots).toBe(VIET1_TERM_TEST_SLOTS);
    expect(opts.scope).toBe('kid-1:term-test-viet1');
    expect(opts.kind).toBe('stage');
    expect(Number.isInteger(opts.seed)).toBe(true);
  });

  it('reviews in the missed stage, stepping back while locked', () => {
    const opts = startedOpts();
    expect(opts.resolveReview('viet1-stage4')).toBe(1);
    expect(opts.resolveReview('viet1-stage12')).toBe(9);
    expect(opts.resolveReview('viet1-stage17')).toBe(17);
  });

  it('passes review and close through to the home page', () => {
    const entered: number[] = [];
    let closed = 0;
    startViet1TermTest(
      (stage) => entered.push(stage),
      () => closed++,
    );
    const opts = h.started[0] as StartTermTestOptions;
    opts.onReview(9);
    expect(h.closedDialog).toBe(1);
    expect(entered).toEqual([9]);
    opts.onClose();
    expect(closed).toBe(1);
  });

  it('never starts while stage 12 or 17 is not ready', () => {
    for (const missing of [12, 17]) {
      h.ready.delete(missing);
      startViet1TermTest(
        () => {},
        () => {},
      );
      h.ready.add(missing);
    }
    expect(h.started).toEqual([]);
    expect(h.unlock).not.toHaveBeenCalled();
  });
});

describe('the drawn tests', () => {
  // Two hundred tests in a row, drawn the way the practice run draws them:
  // the planner picks the skills, skillPlan draws fresh around the last
  // run, and a question that does not fit is drawn again at most 20 times.
  for (const voice of [true, false]) {
    it(`200 tests in a row fit their slots, voice ${voice ? 'on' : 'off'}`, () => {
      h.voice = voice;
      const fits = startedOpts().fits;
      expect(fits).toBeDefined();
      const lastRun = createLastRunItems(null);
      let previous: number[] = [];
      for (let test = 0; test < 200; test++) {
        const seed = 20261230 + test;
        const { keys, tiers } = planTermTest(VIET1_TERM_TEST_SLOTS, mulberry32(seed));
        const rng = mulberry32(seed ^ 0x9e3779b9);
        const run = lastRun.begin('kid-1:term-test-viet1');
        const shown: number[] = [];
        const words: string[] = [];
        const prints: number[] = [];
        keys.forEach((key, index) => {
          const skillId = key.replace(/^sk:/, '');
          const draw = () => skillPlan(skillId, 1, rng, [], shown, run.previous, tiers[index]);
          let plan = draw();
          for (let tries = 0; fits && !fits(plan.item, index) && tries < 20; tries++) plan = draw();
          const item = plan.item as VietItem;
          const slot = VIET1_TERM_TEST_SLOTS[index] as (typeof VIET1_TERM_TEST_SLOTS)[number];
          const where = `voice ${voice} test ${test} slot ${index} ${skillId}`;
          expect(plan.tier, where).toBe(slot.tier);
          expect(slot.kinds, where).toContain(item.asks?.[0]);
          expect(words, where).not.toContain(item.word);
          words.push(item.word);
          const fp = itemFingerprint(item);
          expect(previous, where).not.toContain(fp);
          prints.push(fp);
          shown.push(fp);
          run.record(fp);
        });
        expect(words).toHaveLength(10);
        previous = prints;
      }
    });
  }
});
