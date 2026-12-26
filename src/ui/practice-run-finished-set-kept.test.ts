// A daily set answered to its end keeps its day with its answers, so a page
// closed before the finish still counts that day at the next start. A
// question that could not load is skipped: the last question having its
// result is what counts as finished, not the number recorded.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuestionOutcome } from '../learning/session-recorder';
import type { GameStore } from '../store/game-store-api';
import { RUNS_IN_HAND_STORAGE_KEY } from './run-in-hand';

interface QuizCallbacks {
  onAnswered(outcome: QuestionOutcome): void;
  onNext(): void;
  onLeave(): void;
}

let callbacks: QuizCallbacks | undefined;
const dialog = Object.assign(new EventTarget(), { open: false });
const commitDailyAnswers = vi.fn(async () => true);

vi.mock('./replay-pay-gate', () => ({
  openReplayPayGate: () => ({ tier: 'full', half: false, played: async () => {}, end: () => {} }),
}));
vi.mock('./daily-quiz-item', () => ({
  quizItemHtml: () => '',
  mountQuizItem: (_q: unknown, _last: boolean, cb: QuizCallbacks) => {
    callbacks = cb;
    return () => null;
  },
}));
vi.mock('../quiz/daily-question', () => ({ buildDailyQuestion: () => ({}) }));
vi.mock('./dialog', () => ({
  openDialog: () => {
    dialog.open = true;
  },
  closeDialog: () => {
    dialog.open = false;
  },
}));
vi.mock('./icons', () => ({ byId: () => dialog }));
vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./game-state', () => ({ gameState: { progress: { coins: 0, eCoins: 0 } } }));
vi.mock('./progress-sync', () => ({ commitDailyAnswers: () => commitDailyAnswers() }));

const { destroyPracticeRun, startPracticeRun } = await import('./practice-run');

const store = {
  getSnapshot: () => ({ profile: { id: 'p1' }, factStats: {} }),
  nextSessionNo: () => 1,
} as unknown as GameStore;
const answer: QuestionOutcome = {
  factKey: 'mul:2x3',
  ms: 1000,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
};
const stored = new Map<string, string>();
const kept = (): unknown[] =>
  Object.values(JSON.parse(stored.get(RUNS_IN_HAND_STORAGE_KEY) ?? '{}'));
const pressX = (): void => {
  dialog.open = false;
  dialog.dispatchEvent(new Event('close'));
};
const settle = () => new Promise((resolve) => setTimeout(resolve));

beforeEach(() => {
  destroyPracticeRun();
  dialog.open = false;
  callbacks = undefined;
  stored.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
    removeItem: (key: string) => stored.delete(key),
  });
  vi.clearAllMocks();
});

describe('a daily set answered to its end', () => {
  it('keeps its day with the answers after the last one', () => {
    startPracticeRun({
      store,
      keys: ['mul:2x3', 'mul:2x4'],
      seed: 1,
      kind: 'daily',
      playKey: 'daily',
      titleFor: () => '',
      dailyDay: 20345,
      onFinish: vi.fn(),
    });
    callbacks?.onAnswered(answer);
    expect(kept()[0]).not.toMatchObject({ finish: { dailyDay: 20345 } });
    callbacks?.onNext();
    callbacks?.onAnswered({ ...answer, factKey: 'mul:2x4' });
    expect(kept()[0]).toMatchObject({ finish: { dailyDay: 20345 } });
  });

  it('counts as finished on the X even when a question was skipped', async () => {
    const onFinish = vi.fn();
    startPracticeRun({
      store,
      keys: ['mul:2x3', 'mul:2x4', 'mul:2x5'],
      seed: 1,
      kind: 'daily',
      playKey: 'daily',
      titleFor: () => '',
      dailyDay: 20345,
      onFinish,
    });
    callbacks?.onAnswered(answer);
    callbacks?.onNext();
    callbacks?.onNext(); // the middle question could not load: skipped, nothing recorded
    callbacks?.onAnswered({ ...answer, factKey: 'mul:2x5' });
    pressX();
    await settle();
    expect(onFinish).toHaveBeenCalledOnce();
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ closed: true });
  });

  it('does not count on the X while the last question is unanswered', async () => {
    const onFinish = vi.fn();
    startPracticeRun({
      store,
      keys: ['mul:2x3', 'mul:2x4'],
      seed: 1,
      kind: 'daily',
      playKey: 'daily',
      titleFor: () => '',
      dailyDay: 20345,
      onFinish,
    });
    callbacks?.onAnswered(answer);
    callbacks?.onNext();
    pressX();
    await settle();
    expect(onFinish).not.toHaveBeenCalled();
  });
});
