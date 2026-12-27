// An English question whose code cannot be fetched is skipped. The practice of the child who does
// no maths has only such questions: with all of them skipped the day counted and paid, "Xong rồi!".
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuestionOutcome } from '../learning/session-recorder';
import type { GameStore } from '../store/game-store-api';
import type { EnglishStepCallbacks } from './practice-run-english-step';

/** Which questions come up and are answered; the others are skipped, their code did not arrive. */
let answered: readonly number[] = [];
const commitDailyAnswers = vi.fn(async (_batch: unknown, _finish?: unknown) => true);

vi.mock('./replay-pay-gate', () => ({
  openReplayPayGate: () => ({ tier: 'full', half: false, played: async () => {}, end: () => {} }),
}));
vi.mock('./practice-run-english-step', () => ({
  renderEnglishItemStep: async (...args: unknown[]) => {
    const [factKey, , , , getRun, cb] = args as [
      QuestionOutcome['factKey'],
      unknown,
      unknown,
      unknown,
      () => { index: number } | null,
      EnglishStepCallbacks,
    ];
    await Promise.resolve();
    const run = getRun();
    if (run && answered.includes(run.index))
      cb.onAnswered({
        factKey,
        ms: 3_000,
        correct: true,
        firstTry: true,
        usedHint: false,
        wrongAnswers: [],
        coinKind: 'E',
      });
    cb.onNext();
  },
}));
vi.mock('./dialog', () => ({ openDialog: vi.fn(), closeDialog: vi.fn() }));
vi.mock('./icons', () => ({ byId: () => Object.assign(new EventTarget(), { open: false }) }));
vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./run-in-hand', () => ({ keepRunInHand: vi.fn() }));
vi.mock('./game-state', () => ({ gameState: { progress: { coins: 0, eCoins: 0 } } }));
vi.mock('./progress-sync', () => ({ commitDailyAnswers }));

const { currentPracticeRun, startPracticeRun } = await import('./practice-run');
const { ENGLISH_SKILL_IDS } = await import('../english/english-skill-entries');
const { skillKey } = await import('../learning/fact-key');

const store = {
  getSnapshot: () => ({ profile: { id: 'p1' }, factStats: {} }),
  nextSessionNo: () => 1,
} as unknown as GameStore;

/** A practice of three questions, played to its end. */
async function practise(): Promise<{ finished: number }> {
  const onFinish = vi.fn();
  startPracticeRun({
    store,
    keys: ENGLISH_SKILL_IDS.slice(0, 3).map((id) => skillKey(id)),
    seed: 1,
    kind: 'daily',
    playKey: 'daily',
    titleFor: () => '',
    onFinish,
  });
  await new Promise((resolve) => setTimeout(resolve));
  return { finished: onFinish.mock.calls.length };
}

beforeEach(() => {
  answered = [];
  commitDailyAnswers.mockClear();
});

describe('a practice whose questions could not be fetched', () => {
  it('ends without counting the day when no question came up', async () => {
    expect(await practise()).toEqual({ finished: 0 });
    expect(commitDailyAnswers).not.toHaveBeenCalled();
    expect(currentPracticeRun()).toBeNull();
  });

  it('still counts with the questions that did come up', async () => {
    answered = [1];
    expect(await practise()).toEqual({ finished: 1 });
    expect(commitDailyAnswers).toHaveBeenCalledTimes(1);
  });
});
