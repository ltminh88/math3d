// Leaving the daily set before answering commits nothing, so the day seed has not moved:
// the run's item seed must, or re-entering shows the very same item (math and English
// items both draw from the run's rng). The planned set itself stays the day's set.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createRunStartSeeds } from '../learning/run-start-seed';

const started: { seed: number; keys: readonly string[] }[] = [];
const planned: number[] = [];
let memorySeeds = createRunStartSeeds(null);

vi.mock('../learning/run-start-seed', async (importActual) => {
  const actual = await importActual<typeof import('../learning/run-start-seed')>();
  return {
    ...actual,
    runStartSeeds: { seedFor: (scope: string, base: number) => memorySeeds.seedFor(scope, base) },
  };
});
vi.mock('../learning/daily-planner', async (importActual) => {
  const actual = await importActual<typeof import('../learning/daily-planner')>();
  return {
    ...actual,
    dailyUnlocked: () => true,
    planDailySet: (input: { seed: number }) => {
      planned.push(input.seed);
      return ['mul:2x3', 'sk:en-cec-u3-words'];
    },
  };
});
vi.mock('./practice-run', () => ({
  startPracticeRun: (opts: { seed: number; keys: readonly string[] }) => {
    started.push({ seed: opts.seed, keys: opts.keys });
  },
  isKeyRenderable: () => true,
  destroyPracticeRun: vi.fn(),
}));
vi.mock('./progress-sync', () => ({
  connectedStore: () => ({
    getSnapshot: () => ({
      profile: { id: 'p1' },
      factStats: {},
      levelProgress: {},
      daily: { lastCountedDay: null, streak: 0 },
    }),
  }),
}));
vi.mock('./game-state', () => ({
  getWorld: () => ({ active: true }),
  gameState: { audio: { unlock: vi.fn() }, progress: { questComplete: true, coins: 0 } },
}));
vi.mock('./active-learner', () => ({ activeLearner: () => 'both' }));
vi.mock('../learning/content-access', () => ({
  contentAccessFor: () => ({ math: true, english: true }),
}));
vi.mock('../learning/daily-streak', () => ({
  DAILY_FINISH_COINS: 10,
  dailyCountedToday: () => false,
}));
vi.mock('../levels/shared/level-gates', () => ({ isLevelRunning: () => false }));
vi.mock('./learner-landing', () => ({ englishHomeOpen: () => false }));
vi.mock('./dialog', () => ({ openDialog: vi.fn(), closeDialog: vi.fn() }));
vi.mock('./icons', () => ({ byId: vi.fn() }));
vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./toast-and-persist', () => ({ showToast: vi.fn() }));
vi.mock('./daily-test-hook', () => ({ installDailyTestHook: vi.fn() }));
vi.mock('./daily-finish-screen', () => ({ finishScreenHtml: () => '' }));

const { openDailyPractice } = await import('./daily-practice');
const { dailySeed } = await import('../learning/daily-planner');
const { dayNumber } = await import('../learning/daily-intervals');

beforeEach(() => {
  started.length = 0;
  planned.length = 0;
  memorySeeds = createRunStartSeeds(null);
});

describe('daily practice: re-entry after leaving unanswered', () => {
  it('the first start of the day keeps the day seed', () => {
    openDailyPractice();
    expect(started[0]?.seed).toBe(dailySeed(dayNumber(Date.now()), 'p1'));
  });

  it('each re-entry runs with a new item seed, on the same planned set', () => {
    for (let i = 0; i < 4; i++) openDailyPractice();
    expect(started).toHaveLength(4);
    expect(new Set(started.map((s) => s.seed)).size).toBe(4);
    expect(new Set(planned).size).toBe(1);
    expect(new Set(started.map((s) => s.keys.join(','))).size).toBe(1);
  });
});
