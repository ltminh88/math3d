// Every question has its result, then the child closes the box instead of asking for the
// results screen: the run still counts as finished, only the screen is skipped.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuestionOutcome } from '../learning/session-recorder';
import type { GameStore } from '../store/game-store-api';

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
const start = (keys: string[], onFinish = vi.fn()) =>
  startPracticeRun({
    store,
    keys,
    seed: 1,
    kind: 'daily',
    playKey: 'daily',
    titleFor: () => '',
    onFinish,
  });
const pressX = (): void => {
  dialog.open = false;
  dialog.dispatchEvent(new Event('close'));
};
const settle = () => new Promise((resolve) => setTimeout(resolve));

beforeEach(() => {
  destroyPracticeRun();
  dialog.open = false;
  callbacks = undefined;
  vi.clearAllMocks();
});

describe('practice run closed after the last answer', () => {
  it('counts as finished when closed with the X, without the results screen', async () => {
    const onFinish = vi.fn();
    start(['mul:2x3'], onFinish);
    callbacks?.onAnswered(answer);
    pressX();
    await settle();
    expect(onFinish).toHaveBeenCalledOnce();
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ coins: 5, total: 1, closed: true });
  });

  it('counts as finished when left by the leave button', async () => {
    const onFinish = vi.fn();
    start(['mul:2x3'], onFinish);
    callbacks?.onAnswered(answer);
    callbacks?.onLeave();
    await settle();
    expect(onFinish).toHaveBeenCalledOnce();
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ closed: true });
  });

  it('does not count while a question is still unanswered', async () => {
    const onFinish = vi.fn();
    start(['mul:2x3', 'mul:2x4'], onFinish);
    callbacks?.onAnswered(answer);
    pressX();
    await settle();
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('finishes only once however it is closed afterwards', async () => {
    const onFinish = vi.fn();
    start(['mul:2x3'], onFinish);
    callbacks?.onAnswered(answer);
    callbacks?.onNext();
    pressX();
    await settle();
    expect(onFinish).toHaveBeenCalledOnce();
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ closed: false });
  });
});
