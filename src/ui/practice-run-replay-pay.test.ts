// A practice run (lesson or daily) opens its replay pay gate for its play key, marks the play
// on each answer, reports half pay to the finish screen, and ends the gate when the run ends.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuestionOutcome } from '../learning/session-recorder';
import type { GameStore } from '../store/game-store-api';

interface QuizCallbacks {
  onAnswered(outcome: QuestionOutcome): void;
  onNext(): void;
  onLeave(): void;
}

let callbacks: QuizCallbacks | undefined;
const gate = { half: true, played: vi.fn(() => Promise.resolve()), end: vi.fn() };
const openReplayPayGate = vi.fn((_store: unknown, _key: string) => gate);

vi.mock('./replay-pay-gate', () => ({
  openReplayPayGate: (store: unknown, key: string) => openReplayPayGate(store, key),
}));
vi.mock('./daily-quiz-item', () => ({
  quizItemHtml: () => '',
  mountQuizItem: (_q: unknown, _last: boolean, cb: QuizCallbacks) => {
    callbacks = cb;
    return () => null;
  },
}));
vi.mock('../quiz/daily-question', () => ({ buildDailyQuestion: () => ({}) }));
vi.mock('./dialog', () => ({ openDialog: vi.fn(), closeDialog: vi.fn() }));
vi.mock('./icons', () => ({ byId: () => ({ addEventListener: vi.fn() }) }));
vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./game-state', () => ({ gameState: { progress: { coins: 0, eCoins: 0 } } }));
vi.mock('./progress-sync', () => ({ commitDailyAnswers: vi.fn(() => Promise.resolve(true)) }));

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
    kind: 'lesson',
    playKey: 'lesson:3',
    titleFor: () => '',
    onFinish,
  });

beforeEach(() => {
  vi.clearAllMocks();
  callbacks = undefined;
  destroyPracticeRun();
});

describe('practice run: replay pay wiring', () => {
  it('opens the gate with its play key and marks the play on an answer', () => {
    start(['mul:2x3']);
    expect(openReplayPayGate.mock.calls[0]?.[1]).toBe('lesson:3');
    expect(gate.played).not.toHaveBeenCalled();
    callbacks?.onAnswered(answer);
    expect(gate.played).toHaveBeenCalledOnce();
  });

  it('a finished run ends the gate and tells the finish screen it paid half', async () => {
    const onFinish = vi.fn();
    start(['mul:2x3'], onFinish);
    callbacks?.onAnswered(answer);
    callbacks?.onNext();
    await vi.waitFor(() => expect(onFinish).toHaveBeenCalledOnce());
    expect(gate.end).toHaveBeenCalled();
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ replayHalf: true });
  });

  it('leaving before any answer ends the gate without marking a play', async () => {
    start(['mul:2x3', 'mul:2x4']);
    callbacks?.onLeave();
    await vi.waitFor(() => expect(gate.end).toHaveBeenCalled());
    expect(gate.played).not.toHaveBeenCalled();
  });
});
