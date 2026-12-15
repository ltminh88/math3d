// The island test hook mounts a run over the village: the world behind the
// full-screen container must pause while the run is up (the real level host
// suspends it), and the pause state from before the mount is restored when
// the run finishes or is aborted.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const world = { paused: false, pausedForHook: false };
let resolveRun: (result: { correctCount: number; roundsPlayed: number }) => void = () => {};
let rejectRun: (error: Error) => void = () => {};
const startEnglishRun = vi.fn(
  () =>
    new Promise<{ correctCount: number; roundsPlayed: number }>((resolve, reject) => {
      resolveRun = resolve;
      rejectRun = reject;
    }),
);

vi.mock('../game-state', () => ({ getWorld: () => world }));
vi.mock('../progress-sync', () => ({
  connectedStore: () => ({
    nextSessionNo: () => 1,
    getSnapshot: () => ({ profile: { id: 'p1' }, factStats: {} }),
  }),
  commitLevelRun: vi.fn(async () => null),
}));
vi.mock('./english-run', () => ({
  startEnglishRun,
  getEnglishRunLive: () => ({
    round: 0,
    total: 0,
    done: false,
    skillId: null,
    item: null,
    hintRung: 0,
  }),
}));

const { createIslandTestHook } = await import('./english-test-hook');

const slots = [{ skillId: 'en-lwb-color-by-text', kind: 'color-by-text' }] as const;

beforeEach(() => {
  world.paused = false;
  world.pausedForHook = false;
  startEnglishRun.mockClear();
  const element = () => ({
    id: '',
    className: '',
    textContent: '',
    style: { cssText: '' },
    appendChild: vi.fn(),
    remove: vi.fn(),
  });
  vi.stubGlobal('document', {
    getElementById: () => null,
    createElement: element,
    body: { appendChild: vi.fn() },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('island test hook pauses the world behind the run', () => {
  it('startWorkbookScript pauses the world while the run is up', () => {
    createIslandTestHook().startWorkbookScript([...slots], 7, 2);
    expect(world.paused).toBe(true);
    expect(world.pausedForHook).toBe(true);
  });

  it('start pauses the world while the run is up', () => {
    createIslandTestHook().start(1, 7);
    expect(world.paused).toBe(true);
  });

  it('finishing the run restores the pause state from before the mount', async () => {
    createIslandTestHook().startWorkbookScript([...slots], 7, 2);
    expect(world.paused).toBe(true);
    resolveRun({ correctCount: 1, roundsPlayed: 1 });
    await vi.waitFor(() => expect(world.paused).toBe(false));
  });

  it('a world already paused before the mount stays paused after the run', async () => {
    world.paused = true;
    createIslandTestHook().startWorkbookScript([...slots], 7, 2);
    resolveRun({ correctCount: 0, roundsPlayed: 1 });
    await Promise.resolve();
    await Promise.resolve();
    expect(world.paused).toBe(true);
  });

  it('starting again without aborting still restores the original pause state', async () => {
    const hook = createIslandTestHook();
    hook.start(1, 7);
    const finishFirst = resolveRun;
    hook.start(1, 8);
    expect(world.paused).toBe(true);
    finishFirst({ correctCount: 0, roundsPlayed: 0 });
    await Promise.resolve();
    await Promise.resolve();
    expect(world.paused).toBe(true);
    resolveRun({ correctCount: 1, roundsPlayed: 1 });
    await vi.waitFor(() => expect(world.paused).toBe(false));
  });

  it('starting again does not abort the previous run', () => {
    const hook = createIslandTestHook();
    hook.start(7, 2);
    const first = (startEnglishRun.mock.calls as unknown[][])[0]?.[0] as { signal: AbortSignal };
    hook.start(7, 3);
    // Aborting here would let the old run clear the live state the new run
    // just set; specs that start kind after kind read that state.
    expect(first.signal.aborted).toBe(false);
  });

  it('a rejected run restores the pause state from before the mount', async () => {
    createIslandTestHook().startWorkbookScript([...slots], 7, 2);
    expect(world.paused).toBe(true);
    // The error must surface (pageerror in the browser), not be swallowed.
    const surfaced = new Promise<unknown>((resolve) => process.once('unhandledRejection', resolve));
    rejectRun(new Error('setup failed'));
    await expect(surfaced).resolves.toMatchObject({ message: 'setup failed' });
    await vi.waitFor(() => expect(world.paused).toBe(false));
  });

  it('aborting the run restores the pause state from before the mount', async () => {
    const hook = createIslandTestHook();
    hook.startWorkbookScript([...slots], 7, 2);
    expect(world.paused).toBe(true);
    hook.abort();
    resolveRun({ correctCount: 0, roundsPlayed: 0 });
    await vi.waitFor(() => expect(world.paused).toBe(false));
  });
});
