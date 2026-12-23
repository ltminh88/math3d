// The quick check's answers may still be on their way to the store when the child has closed it
// with the X and opened something else: the saving must not touch what is open by then.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuestionOutcome } from '../learning/session-recorder';

interface ItemCallbacks {
  onAnswered(outcome: QuestionOutcome): void;
  onLeave(): void;
}

let callbacks: ItemCallbacks | undefined;
let answersSaved = (): void => {};
const onClose: (() => void)[] = [];
const closeDialog = vi.fn();
const update = vi.fn();
const profile = { id: 'p1' };

vi.mock('./daily-skill-item', () => ({
  skillItemHtml: () => '',
  mountSkillItem: (_plan: unknown, _last: boolean, _signal: unknown, cb: ItemCallbacks) => {
    callbacks = cb;
    return { destroy: () => {} };
  },
}));
vi.mock('./dialog', () => ({ openDialog: vi.fn(), closeDialog: () => closeDialog() }));
vi.mock('./icons', () => ({
  byId: () => ({
    addEventListener: (_type: string, listener: () => void) => onClose.push(listener),
  }),
}));
vi.mock('./progress-sync', () => ({
  connectedStore: () => ({
    getSnapshot: () => ({ profile, factStats: {} }),
    nextSessionNo: () => 1,
  }),
  commitDailyAnswers: () =>
    new Promise<boolean>((resolve) => {
      answersSaved = () => resolve(true);
    }),
}));
vi.mock('./quick-check-finish', () => ({ showQuickCheckFinish: vi.fn() }));
vi.mock('./quick-check-test-hook', () => ({
  installQuickCheckTestHook: vi.fn(),
  removeQuickCheckTestHook: vi.fn(),
}));
vi.mock('../store/app-settings', () => ({
  appSettings: { get: () => ({ lang: 'vi' }), update: (patch: unknown) => update(patch) },
}));
vi.mock('../store/quick-check-per-profile', () => ({
  quickCheckStateOf: () => ({}),
  quickCheckPatch: (_settings: unknown, _profile: unknown, patch: unknown) => patch,
}));

const { currentQuickCheckRun, destroyQuickCheckRun, openQuickCheck } = await import(
  './quick-check-run'
);

const answer: QuestionOutcome = {
  factKey: 'sk:sub-2digit-borrow',
  ms: 1000,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
};

/** The browser closes the dialog itself and tells each listener once. */
const pressX = (): void => {
  for (const listener of onClose.splice(0)) listener();
};

const finishSaving = async (): Promise<void> => {
  answersSaved();
  await new Promise((resolve) => setTimeout(resolve));
};

beforeEach(() => {
  destroyQuickCheckRun();
  onClose.length = 0;
  callbacks = undefined;
  vi.clearAllMocks();
});

describe('quick check closed while its answers are being saved', () => {
  it('keeps the questions left for the next time and leaves a new check alone', async () => {
    openQuickCheck();
    callbacks?.onAnswered(answer);
    pressX();
    openQuickCheck();
    const next = currentQuickCheckRun();
    await finishSaving();
    expect(update).toHaveBeenCalledOnce();
    expect(update.mock.calls[0]?.[0].pending.length).toBeGreaterThan(0);
    expect(next).not.toBeNull();
    expect(currentQuickCheckRun()).toBe(next);
    expect(closeDialog).not.toHaveBeenCalled();
  });

  it('leaves the next dialog alone when nothing was answered', () => {
    openQuickCheck();
    pressX();
    expect(closeDialog).not.toHaveBeenCalled();
    expect(currentQuickCheckRun()).toBeNull();
  });

  it('closes the dialog after saving when the child pressed the leave button', async () => {
    openQuickCheck();
    callbacks?.onAnswered(answer);
    callbacks?.onLeave();
    expect(closeDialog).not.toHaveBeenCalled();
    await finishSaving();
    expect(closeDialog).toHaveBeenCalledOnce();
    expect(currentQuickCheckRun()).toBeNull();
  });
});
