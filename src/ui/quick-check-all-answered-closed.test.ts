// The last probe has its result, then the child closes the box instead of asking for the
// results screen: the check still counts as done (its `at` stamp), only the screen is skipped.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuestionOutcome } from '../learning/session-recorder';

interface ItemCallbacks {
  onAnswered(outcome: QuestionOutcome): void;
  onNext(): void;
  onLeave(): void;
}

let callbacks: ItemCallbacks | undefined;
const dialog = Object.assign(new EventTarget(), { open: false });
const update = vi.fn();
const profile = { id: 'p1' };

vi.mock('./daily-skill-item', () => ({
  skillItemHtml: () => '',
  mountSkillItem: (_plan: unknown, _last: boolean, _signal: unknown, cb: ItemCallbacks) => {
    callbacks = cb;
    return { destroy: () => {} };
  },
}));
vi.mock('./dialog', () => ({
  openDialog: () => {
    dialog.open = true;
  },
  closeDialog: () => {
    dialog.open = false;
  },
}));
vi.mock('./icons', () => ({ byId: () => dialog }));
vi.mock('./progress-sync', () => ({
  connectedStore: () => ({
    getSnapshot: () => ({ profile, factStats: {} }),
    nextSessionNo: () => 1,
  }),
  commitDailyAnswers: async () => true,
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

const { destroyQuickCheckRun, openQuickCheck } = await import('./quick-check-run');

const answer: QuestionOutcome = {
  factKey: 'sk:sub-2digit-borrow',
  ms: 1000,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
};
const pressX = (): void => {
  dialog.open = false;
  dialog.dispatchEvent(new Event('close'));
};
const settle = () => new Promise((resolve) => setTimeout(resolve));
const answerAll = (): void => {
  for (let i = 0; i < 12; i++) {
    callbacks?.onAnswered(answer);
    if (i < 11) callbacks?.onNext();
  }
};

beforeEach(() => {
  destroyQuickCheckRun();
  dialog.open = false;
  callbacks = undefined;
  vi.clearAllMocks();
});

describe('quick check closed after the last answer', () => {
  it('is stamped done when closed with the X', async () => {
    openQuickCheck();
    answerAll();
    update.mockClear();
    pressX();
    await settle();
    expect(update).toHaveBeenCalledOnce();
    expect(update.mock.calls[0]?.[0].at).toBeTypeOf('number');
  });

  it('is stamped done when left by the leave button', async () => {
    openQuickCheck();
    answerAll();
    update.mockClear();
    callbacks?.onLeave();
    await settle();
    expect(update).toHaveBeenCalledOnce();
    expect(update.mock.calls[0]?.[0].at).toBeTypeOf('number');
  });

  it('is not stamped while probes are still unanswered', async () => {
    openQuickCheck();
    callbacks?.onAnswered(answer);
    update.mockClear();
    pressX();
    await settle();
    expect(update).not.toHaveBeenCalled();
  });
});
