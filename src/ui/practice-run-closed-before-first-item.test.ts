// A lesson that starts with an English item opens its dialog only once that item's code is there.
// The browser may tell of the closing of the dialog before it in the meantime.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameStore } from '../store/game-store-api';

const dialog = Object.assign(new EventTarget(), { open: false });
let firstItemReady = (): void => {};

vi.mock('./replay-pay-gate', () => ({
  openReplayPayGate: () => ({ tier: 'full', half: false, played: async () => {}, end: () => {} }),
}));
vi.mock('./practice-run-english-step', () => ({
  renderEnglishItemStep: async (...args: unknown[]) => {
    const getRun = args[4] as () => { current: unknown } | null;
    await new Promise<void>((resolve) => {
      firstItemReady = resolve;
    });
    const run = getRun();
    if (!run) return;
    dialog.open = true;
    run.current = { destroy: () => {}, missed: () => null };
  },
}));
vi.mock('./dialog', () => ({ openDialog: vi.fn(), closeDialog: vi.fn() }));
vi.mock('./icons', () => ({ byId: () => dialog }));
vi.mock('./hud', () => ({ refreshHud: vi.fn() }));
vi.mock('./game-state', () => ({ gameState: { progress: { coins: 0, eCoins: 0 } } }));
vi.mock('./progress-sync', () => ({ commitDailyAnswers: vi.fn(async () => true) }));

const { currentPracticeRun, destroyPracticeRun, startPracticeRun } = await import('./practice-run');
const { ENGLISH_SKILL_IDS } = await import('../english/english-skill-entries');
const { skillKey } = await import('../learning/fact-key');

const store = {
  getSnapshot: () => ({ profile: { id: 'p1' }, factStats: {} }),
  nextSessionNo: () => 1,
} as unknown as GameStore;

const start = () =>
  startPracticeRun({
    store,
    keys: [skillKey(ENGLISH_SKILL_IDS[0] as string)],
    seed: 1,
    kind: 'lesson',
    playKey: 'lesson:3',
    titleFor: () => '',
    onFinish: vi.fn(),
  });
const tellOfClosing = () => dialog.dispatchEvent(new Event('close'));
const showFirstItem = async (): Promise<void> => {
  firstItemReady();
  await new Promise((resolve) => setTimeout(resolve));
};

beforeEach(() => {
  destroyPracticeRun();
  dialog.open = false;
});

describe('a practice run whose first item is still on its way', () => {
  it('is not ended by the closing of the dialog before it', async () => {
    const run = start();
    tellOfClosing();
    expect(currentPracticeRun()).toBe(run);
    await showFirstItem();
    expect(dialog.open).toBe(true);
  });

  it('ends when the child closes its first item', async () => {
    start();
    await showFirstItem();
    dialog.open = false;
    tellOfClosing();
    expect(currentPracticeRun()).toBeNull();
  });

  it('ends when the child closes the dialog it was started from', () => {
    dialog.open = true;
    start();
    dialog.open = false;
    tellOfClosing();
    expect(currentPracticeRun()).toBeNull();
  });
});
