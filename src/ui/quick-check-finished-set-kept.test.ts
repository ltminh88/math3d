// A quick check answered to its last probe keeps its stamp with its answers,
// so a page closed before the finish still counts it done at the next start.
// Closing with the X after a wrong twelfth probe puts that probe in pending,
// as pressing for the results does.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { QuestionOutcome } from '../learning/session-recorder';
import { RUNS_IN_HAND_STORAGE_KEY } from './run-in-hand';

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

const { currentQuickCheckRun, destroyQuickCheckRun, openQuickCheck } = await import(
  './quick-check-run'
);

const right: QuestionOutcome = {
  factKey: 'sk:sub-2digit-borrow',
  ms: 1000,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
};
const stored = new Map<string, string>();
const kept = (): Array<{ finish?: { quickCheckAt?: number; pending?: string[] } }> =>
  Object.values(JSON.parse(stored.get(RUNS_IN_HAND_STORAGE_KEY) ?? '{}'));
const pressX = (): void => {
  dialog.open = false;
  dialog.dispatchEvent(new Event('close'));
};
const settle = () => new Promise((resolve) => setTimeout(resolve));
const answerEleven = (): void => {
  for (let i = 0; i < 11; i++) {
    callbacks?.onAnswered(right);
    callbacks?.onNext();
  }
};

beforeEach(() => {
  destroyQuickCheckRun();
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

describe('a quick check answered to its last probe', () => {
  it('keeps its stamp and pending probes with the answers', () => {
    openQuickCheck();
    answerEleven();
    expect(kept()[0]?.finish).toBeUndefined();
    callbacks?.onAnswered(right);
    expect(kept()[0]?.finish?.quickCheckAt).toBeTypeOf('number');
    expect(Array.isArray(kept()[0]?.finish?.pending)).toBe(true);
  });

  it('puts a wrong twelfth probe in pending when closed with the X', async () => {
    openQuickCheck();
    // A wrong first add probe is retried, which puts an add probe twelfth:
    // only those are kept pending when missed.
    callbacks?.onAnswered({ ...right, correct: false, firstTry: false });
    callbacks?.onNext();
    for (let i = 0; i < 10; i++) {
      callbacks?.onAnswered(right);
      callbacks?.onNext();
    }
    const twelfth = currentQuickCheckRun()?.currentItem?.probe.id;
    callbacks?.onAnswered({ ...right, correct: false, firstTry: false });
    expect(kept()[0]?.finish?.pending).toContain(twelfth);
    update.mockClear();
    pressX();
    await settle();
    const stamp = update.mock.calls.find((call) => call[0].at !== undefined)?.[0];
    expect(stamp?.pending).toContain(twelfth);
  });
});
