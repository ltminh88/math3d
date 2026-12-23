// A child may close the dialog with its X and open another one while the answers are still being
// saved. The saving must not close that new dialog, nor end the run it shows.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuestionOutcome } from '../learning/session-recorder';
import type { GameStore } from '../store/game-store-api';

interface QuizCallbacks {
  onAnswered(outcome: QuestionOutcome): void;
  onNext(): void;
  onLeave(): void;
}

let callbacks: QuizCallbacks | undefined;
let answersSaved = (): void => {};
/** The page's one dialog. The browser shuts it at once and tells the listeners a moment later. */
const dialog = Object.assign(new EventTarget(), { open: false });
const closeDialog = vi.fn(() => {
  dialog.open = false;
});
const commitDailyAnswers = vi.fn(
  () =>
    new Promise<boolean>((resolve) => {
      answersSaved = () => resolve(true);
    }),
);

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
  closeDialog: () => closeDialog(),
}));
vi.mock('./icons', () => ({ byId: () => dialog }));
vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./game-state', () => ({ gameState: { progress: { coins: 0, eCoins: 0 } } }));
vi.mock('./progress-sync', () => ({ commitDailyAnswers: () => commitDailyAnswers() }));

const { currentPracticeRun, destroyPracticeRun, startPracticeRun } = await import('./practice-run');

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

const tellOfClosing = () => dialog.dispatchEvent(new Event('close'));
const pressX = (): void => {
  dialog.open = false;
  tellOfClosing();
};

const finishSaving = async (): Promise<void> => {
  answersSaved();
  await new Promise((resolve) => setTimeout(resolve));
};

beforeEach(() => {
  destroyPracticeRun();
  dialog.open = false;
  callbacks = undefined;
  vi.clearAllMocks();
});

describe('practice run closed while its answers are being saved', () => {
  it('leaves a dialog opened meanwhile alone', async () => {
    start(['mul:2x3', 'mul:2x4']);
    callbacks?.onAnswered(answer);
    pressX();
    expect(commitDailyAnswers).toHaveBeenCalledOnce();
    await finishSaving();
    expect(closeDialog).not.toHaveBeenCalled();
    expect(currentPracticeRun()).toBeNull();
  });

  // The browser tells the listeners late, when the next dialog may be open already.
  it('leaves the next dialog alone when there was nothing to save', () => {
    start(['mul:2x3', 'mul:2x4']);
    pressX();
    expect(commitDailyAnswers).not.toHaveBeenCalled();
    expect(closeDialog).not.toHaveBeenCalled();
    expect(currentPracticeRun()).toBeNull();
  });

  it('leaves a run started meanwhile alone', async () => {
    start(['mul:2x3', 'mul:2x4']);
    callbacks?.onAnswered(answer);
    pressX();
    const next = start(['mul:2x5']);
    await finishSaving();
    expect(currentPracticeRun()).toBe(next);
    expect(closeDialog).not.toHaveBeenCalled();
  });

  it('closes the dialog after saving when the child pressed the leave button', async () => {
    start(['mul:2x3', 'mul:2x4']);
    callbacks?.onAnswered(answer);
    callbacks?.onLeave();
    expect(closeDialog).not.toHaveBeenCalled();
    await finishSaving();
    expect(closeDialog).toHaveBeenCalledOnce();
    expect(currentPracticeRun()).toBeNull();
  });

  it('leaves a run alone that started before the browser told of the closing', async () => {
    start(['mul:2x3', 'mul:2x4']);
    callbacks?.onAnswered(answer);
    callbacks?.onLeave();
    await finishSaving();
    const next = start(['mul:2x5']);
    tellOfClosing();
    expect(currentPracticeRun()).toBe(next);
    pressX();
    expect(currentPracticeRun()).toBeNull();
  });

  it('still hands over what a finished run earned', async () => {
    const onFinish = vi.fn();
    start(['mul:2x3'], onFinish);
    callbacks?.onAnswered(answer);
    callbacks?.onNext();
    pressX();
    await finishSaving();
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ coins: 5, firstTry: 1, total: 1 });
  });
});
