// An exam run in the practice box: the slot tier wins over the Leitner box,
// the area badge shows, no replay-pay law applies (no play key: no mark, no
// no-coins line, run after run), outcomes are handed back per slot and a
// praise-only answer earns no coins.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { newFactStat } from '../learning/leitner-box';
import { runReplayTier } from '../learning/replay-pay';
import { mulberry32 } from '../learning/seeded-rng';
import type { QuestionOutcome } from '../learning/session-recorder';
import type { ReasoningRoundPlan } from '../levels/shared/reasoning-round-slot';
import type { GameStore } from '../store/game-store-api';
import { skillPlan } from './skill-item-plan';

interface ItemCallbacks {
  onAnswered(outcome: QuestionOutcome): void;
  onNext(): void;
  onLeave(): void;
}

let mounted: { plan: ReasoningRoundPlan; cb: ItemCallbacks; options?: { exam?: boolean } }[] = [];
let htmlArgs: unknown[][] = [];

vi.mock('./daily-skill-item', async (importActual) => ({
  ...(await importActual<typeof import('./daily-skill-item')>()),
  skillItemHtml: (...args: unknown[]) => {
    htmlArgs.push(args);
    return '';
  },
  mountSkillItem: (
    plan: ReasoningRoundPlan,
    _last: boolean,
    _signal: AbortSignal,
    cb: ItemCallbacks,
    options?: { exam?: boolean },
  ) => {
    mounted.push({ plan, cb, options });
    return { destroy: () => {} };
  },
}));
vi.mock('./dialog', () => ({ openDialog: vi.fn(), closeDialog: vi.fn() }));
vi.mock('./icons', () => ({ byId: () => ({ addEventListener: vi.fn() }) }));
vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./game-state', () => ({ gameState: { progress: { coins: 0, eCoins: 0 } } }));
vi.mock('./progress-sync', () => ({ commitDailyAnswers: vi.fn(() => Promise.resolve(true)) }));

const { destroyPracticeRun, startPracticeRun } = await import('./practice-run');
const { openReplayPayGate } = await import('./replay-pay-gate');

const markPlayedToday = vi.fn(() => Promise.resolve(1));
const storeWithBox = (box: number) =>
  ({
    getSnapshot: () => ({
      profile: { id: 'p1' },
      factStats: { 'sk:money-recognize': { ...newFactStat(), box } },
      playedToday: {},
    }),
    nextSessionNo: () => 1,
    markPlayedToday,
  }) as unknown as GameStore;

const praiseOnlyAnswer: QuestionOutcome = {
  factKey: 'sk:money-recognize',
  ms: 1000,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
  rewardPolicy: 'praise-only',
};

const startExam = (box: number, onFinish = vi.fn(), onOutcome = vi.fn()) =>
  startPracticeRun({
    store: storeWithBox(box),
    keys: ['sk:money-recognize'],
    seed: 7,
    kind: 'lesson',
    titleFor: () => 'Thi thử cuối học kì 1 · Câu 1/10',
    exam: { tiers: [3], badges: ['Đo lường'], onOutcome },
    onFinish,
  });

beforeEach(() => {
  vi.clearAllMocks();
  mounted = [];
  htmlArgs = [];
  destroyPracticeRun();
});

describe('skillPlan tier override', () => {
  it('the slot tier wins whatever the Leitner box says', () => {
    expect(skillPlan('money-recognize', 1, mulberry32(1), [], [], [], 3).tier).toBe(3);
    expect(skillPlan('money-recognize', 5, mulberry32(1), [], [], [], 1).tier).toBe(1);
  });
});

describe('exam run', () => {
  it('draws at the slot tier, shows the area badge and mounts as an exam', () => {
    startExam(1);
    expect(mounted).toHaveLength(1);
    expect(mounted[0]?.plan.tier).toBe(3);
    expect(mounted[0]?.options).toEqual({ exam: true });
    expect(htmlArgs[0]?.[3]).toBe('Đo lường');
  });

  it('hands each outcome back with its slot index and earns no coins', async () => {
    const onFinish = vi.fn();
    const onOutcome = vi.fn();
    const run = startExam(1, onFinish, onOutcome);
    mounted[0]?.cb.onAnswered(praiseOnlyAnswer);
    expect(onOutcome).toHaveBeenCalledWith(praiseOnlyAnswer, 0);
    expect(run.earnedCoins).toBe(0);
    expect(run.firstTryCount).toBe(1);
    mounted[0]?.cb.onNext();
    await vi.waitFor(() => expect(onFinish).toHaveBeenCalledOnce());
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ coins: 0, replayTier: 'full' });
  });

  it('three exams in a row: no play mark, no no-coins line, full tier throughout', async () => {
    for (let i = 0; i < 3; i++) {
      const onFinish = vi.fn();
      const run = startExam(1, onFinish);
      expect(run.startNote).toBeNull();
      expect(runReplayTier()).toBe('full');
      mounted.at(-1)?.cb.onAnswered(praiseOnlyAnswer);
      mounted.at(-1)?.cb.onNext();
      await vi.waitFor(() => expect(onFinish).toHaveBeenCalledOnce());
      expect(runReplayTier()).toBe('full');
      destroyPracticeRun();
    }
    expect(markPlayedToday).not.toHaveBeenCalled();
  });
});

describe('replay pay gate without a play key', () => {
  it('opens full, marks nothing and ends full', async () => {
    const gate = openReplayPayGate(storeWithBox(1), undefined);
    expect(gate.tier).toBe('full');
    expect(gate.half).toBe(false);
    expect(runReplayTier()).toBe('full');
    await gate.played();
    expect(markPlayedToday).not.toHaveBeenCalled();
    gate.end();
    expect(runReplayTier()).toBe('full');
  });
});
