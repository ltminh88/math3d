// The quick check's stamp and its probes for next time belong to the child who took it, also when
// a save code or a new start in another window has brought another child meanwhile.
import { afterEach, expect, it, vi } from 'vitest';
import type { QuestionOutcome } from '../learning/session-recorder';

interface ItemCallbacks {
  onAnswered(outcome: QuestionOutcome): void;
  onNext(): void;
}

let callbacks: ItemCallbacks | undefined;
let active = { id: 'the-child-who-started' };
const stamped = new Set<string>();

vi.mock('./daily-skill-item', () => ({
  skillItemHtml: () => '',
  mountSkillItem: (_plan: unknown, _last: boolean, _signal: unknown, cb: ItemCallbacks) => {
    callbacks = cb;
    return { destroy: () => {} };
  },
}));
vi.mock('./dialog', () => ({ openDialog: () => {}, closeDialog: () => {} }));
vi.mock('./icons', () => ({ byId: () => Object.assign(new EventTarget(), { open: true }) }));
vi.mock('./progress-sync', () => ({
  connectedStore: () => ({
    getSnapshot: () => ({ profile: active, factStats: {} }),
    nextSessionNo: () => 1,
  }),
  commitDailyAnswers: async () => true,
}));
vi.mock('./quick-check-finish', () => ({ showQuickCheckFinish: () => {} }));
vi.mock('./quick-check-test-hook', () => ({
  installQuickCheckTestHook: () => {},
  removeQuickCheckTestHook: () => {},
}));
vi.mock('../store/app-settings', () => ({
  appSettings: {
    get: () => ({ lang: 'vi' }),
    update: (patch: { quickCheckByProfile?: Record<string, unknown> }) => {
      for (const id of Object.keys(patch.quickCheckByProfile ?? {})) stamped.add(id);
    },
  },
}));

const { destroyQuickCheckRun, openQuickCheck } = await import('./quick-check-run');

afterEach(() => destroyQuickCheckRun());

it('stamps the child who took the check', async () => {
  openQuickCheck();
  active = { id: 'the-other-child' };
  for (let i = 0; i < 12; i++) {
    callbacks?.onAnswered({
      factKey: 'sk:sub-2digit-borrow',
      ms: 1000,
      correct: true,
      firstTry: true,
      usedHint: false,
      wrongAnswers: [],
    });
    callbacks?.onNext();
  }
  await new Promise((resolve) => setTimeout(resolve));
  expect([...stamped]).toEqual(['the-child-who-started']);
});
