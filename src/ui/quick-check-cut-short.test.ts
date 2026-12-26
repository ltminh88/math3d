// A quick check the device cuts short keeps what was answered: the answers lie on the device, and
// the next check goes on with the questions not asked yet.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { quickCheckOrder } from '../learning/quick-check-plan';
import type { QuestionOutcome } from '../learning/session-recorder';
import type { QuickCheckState } from '../store/quick-check-per-profile';
import { forgetRunInHand, runsInHand } from './run-in-hand';

interface ItemCallbacks {
  onAnswered(outcome: QuestionOutcome): void;
  onNext(): void;
}

let callbacks: ItemCallbacks | undefined;
let asked: string[] = [];
/** What the settings hold for the child, from one check to the next. */
let saved: QuickCheckState = {};
const dialog = Object.assign(new EventTarget(), { open: false });

vi.mock('./daily-skill-item', () => ({
  skillItemHtml: () => '',
  mountSkillItem: (
    plan: { skillId: string },
    _last: boolean,
    _signal: unknown,
    cb: ItemCallbacks,
  ) => {
    asked.push(plan.skillId);
    callbacks = cb;
    return { destroy: () => {} };
  },
}));
vi.mock('./dialog', () => ({ openDialog: () => {}, closeDialog: () => {} }));
vi.mock('./icons', () => ({ byId: () => dialog }));
vi.mock('./progress-sync', () => ({
  connectedStore: () => ({
    getSnapshot: () => ({ profile: { id: 'p1' }, factStats: {} }),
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
  appSettings: {
    get: () => ({ lang: 'vi' }),
    update: (patch: QuickCheckState) => {
      saved = { ...saved, ...patch };
    },
  },
}));
vi.mock('../store/quick-check-per-profile', () => ({
  quickCheckStateOf: () => saved,
  quickCheckPatch: (_settings: unknown, _profile: unknown, patch: unknown) => patch,
}));

const { destroyQuickCheckRun, openQuickCheck } = await import('./quick-check-run');

const right = (factKey: string): QuestionOutcome => ({
  factKey,
  ms: 1000,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
});

const stored = new Map<string, string>();
beforeEach(() => {
  stored.clear();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => stored.set(key, value),
  });
  asked = [];
  saved = {};
});
afterEach(() => {
  destroyQuickCheckRun();
  for (const { delta } of runsInHand()) forgetRunInHand(delta.batchId);
  vi.unstubAllGlobals();
});

describe('a quick check cut short', () => {
  it('has kept every answer on the device', () => {
    openQuickCheck();
    expect(runsInHand()).toEqual([]);
    callbacks?.onAnswered(right('sk:add-sub-bug-choice'));
    expect(runsInHand().map(({ delta }) => delta.facts)).toMatchObject([
      { 'sk:add-sub-bug-choice': { a: 1, c: 1 } },
    ]);
  });

  it('goes on next time with the question it was showing', () => {
    openQuickCheck();
    for (let i = 0; i < 2; i += 1) {
      callbacks?.onAnswered(right('sk:add-sub-bug-choice'));
      callbacks?.onNext();
    }
    // The third question stands on the screen, not answered yet, when the page goes away.
    const cut = asked.at(-1);
    expect(saved.pending).toEqual(
      quickCheckOrder([])
        .slice(2)
        .map(({ id }) => id),
    );
    destroyQuickCheckRun();
    asked = [];
    openQuickCheck();
    expect(asked[0]).toBe(cut);
  });

  it('starts from the beginning when nothing was answered', () => {
    openQuickCheck();
    destroyQuickCheckRun();
    expect(saved).toEqual({});
  });
});
