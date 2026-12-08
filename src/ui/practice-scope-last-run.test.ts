// No-repeat plan, phase 02: daily and lesson runs open the last-run list of
// their own scope — per child, the daily set without its day, a lesson by number.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LastRun } from '../learning/last-run-items';

const scopes: string[] = [];
const started: { lastRun?: LastRun }[] = [];
const session: LastRun = { previous: [1, 2], record: () => {} };

vi.mock('../learning/last-run-items', async (importActual) => ({
  ...(await importActual<typeof import('../learning/last-run-items')>()),
  lastRunItems: {
    begin: (scope: string) => {
      scopes.push(scope);
      return session;
    },
  },
}));
vi.mock('./practice-run', () => ({
  startPracticeRun: (opts: { lastRun?: LastRun }) => started.push(opts),
  isKeyRenderable: () => true,
  destroyPracticeRun: vi.fn(),
}));
vi.mock('../learning/daily-planner', async (importActual) => ({
  ...(await importActual<typeof import('../learning/daily-planner')>()),
  dailyUnlocked: () => true,
  planDailySet: () => ['mul:2x3'],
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
vi.mock('../levels/shared/level-gates', () => ({ isLevelRunning: () => false }));
vi.mock('./learner-landing', () => ({ englishHomeOpen: () => false }));
vi.mock('./dialog', () => ({ openDialog: vi.fn(), closeDialog: vi.fn() }));
vi.mock('./icons', () => ({ byId: vi.fn() }));
vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./toast-and-persist', () => ({ showToast: vi.fn() }));
vi.mock('./lesson-picker', () => ({ openLessonPicker: vi.fn() }));

const { openDailyPractice } = await import('./daily-practice');
const { startLessonRun } = await import('./lesson-practice');

beforeEach(() => {
  scopes.length = 0;
  started.length = 0;
});

describe('practice runs open their scope’s last run', () => {
  it('daily: one scope per child, the same every day', () => {
    openDailyPractice();
    expect(scopes).toEqual(['p1:daily']);
    expect(started[0]?.lastRun).toBe(session);
  });

  it('a lesson: one scope per child and lesson', () => {
    startLessonRun(5);
    expect(scopes).toEqual(['p1:lesson:5']);
    expect(started[0]?.lastRun).toBe(session);
  });
});
