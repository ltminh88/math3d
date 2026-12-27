// Entering a level: who may, what is said when nothing starts, and that a stage asked for never
// stays behind for a later run.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LearnerKind } from '../../store/save-schema';
import type { WorldPublicApi } from '../../world/world-public-api';
import type { EnterOutcome } from './level-host';
import type { PlayableLevel } from './level-types';

const h = vi.hoisted(() => ({
  learner: 'grade1' as string,
  store: true,
  outcome: 'entered' as string,
  entered: [] as string[],
  toast: vi.fn(),
  unlock: vi.fn(),
  reload: vi.fn(() => true),
}));

vi.mock('../../core/stale-build-reload', () => ({ reloadForNewBuild: () => h.reload() }));
vi.mock('../../ui/active-learner', () => ({ activeLearner: () => h.learner as LearnerKind }));
vi.mock('../../ui/game-state', () => ({ gameState: { audio: { unlock: () => h.unlock() } } }));
vi.mock('../../ui/toast-and-persist', () => ({ showToast: (text: string) => h.toast(text) }));
vi.mock('../../ui/progress-sync', () => ({
  connectedStore: () => (h.store ? { getSnapshot: () => ({ levelProgress: {} }) } : undefined),
}));
vi.mock('./level-host-ports', () => ({ createLevelHostPorts: () => ({}) }));
vi.mock('./level-host', () => ({
  LevelHost: class {
    running = false;
    async enter(level: PlayableLevel): Promise<EnterOutcome> {
      h.entered.push(level.id);
      return h.outcome as EnterOutcome;
    }
  },
}));

const { enterHomeLevel, enterLevel, enterRequestedStage, isLevelRunning, setUpLevelHost } =
  await import('./level-entry');
const { takeRequestedStage } = await import('./level-stage-override');
const { tl } = await import('./level-host-strings');
const { th } = await import('../../ui/english/english-home-strings');

const level = (over: Partial<PlayableLevel> = {}): PlayableLevel => ({
  id: 'field',
  tables: [2],
  rounds: 4,
  stages: 6,
  load: () => Promise.reject(new Error('the host is a stand-in')),
  ...over,
});

beforeEach(() => {
  Object.assign(h, { learner: 'grade1', store: true, outcome: 'entered', entered: [] });
  for (const spy of [h.toast, h.unlock, h.reload]) spy.mockClear();
  globalThis.__MATH1_READY__ = true;
});
afterEach(() => {
  globalThis.__MATH1_READY__ = undefined;
  takeRequestedStage('field', 6);
});

describe('before the world is built', () => {
  it('runs no level', async () => {
    expect(isLevelRunning()).toBe(false);
    expect(await enterLevel(level(), true)).toBe('failed');
    expect(h.toast).toHaveBeenCalledWith(tl('loadFailed'));
    setUpLevelHost({} as WorldPublicApi);
  });
});

describe('entering a level', () => {
  it('lets the tap unlock the sound and starts the run', async () => {
    expect(await enterLevel(level(), true)).toBe('entered');
    expect(h.entered).toEqual(['field']);
    expect(h.unlock).toHaveBeenCalledOnce();
    expect(h.toast).not.toHaveBeenCalled();
  });

  it('says that the place is not open for this child', async () => {
    expect(await enterLevel(level(), false)).toBe('failed');
    expect(h.toast).toHaveBeenCalledWith(th('notOpenYet'));
    expect(h.entered).toEqual([]);
  });

  it('says so when the level or the store is missing', async () => {
    expect(await enterLevel(undefined, true)).toBe('failed');
    h.store = false;
    expect(await enterLevel(level(), true)).toBe('failed');
    expect(h.toast.mock.calls).toEqual([[tl('loadFailed')], [tl('loadFailed')]]);
  });

  it('gives the hint of a stage that is still shut', async () => {
    const shut = level({ stagePrereq: () => false, stageLockedHint: (n) => `after ${n - 1}` });
    expect(await enterLevel(shut, true, 3)).toBe('failed');
    expect(h.toast).toHaveBeenCalledWith('after 2');
    expect(h.entered).toEqual([]);
  });

  it('loads the page again when the level left with an older version', async () => {
    h.outcome = 'stale';
    expect(await enterLevel(level(), true)).toBe('stale');
    expect(h.toast).toHaveBeenCalledWith(tl('reloadingNewBuild'));
    h.reload.mockReturnValueOnce(false);
    await enterLevel(level(), true);
    expect(h.toast).toHaveBeenLastCalledWith(tl('loadFailed'));
  });
});

describe('a stage asked for', () => {
  it('waits for the run it was asked for', async () => {
    await enterRequestedStage(level(), true, 4);
    expect(takeRequestedStage('field', 6)).toBe(4);
  });

  it('is forgotten when the run never starts', async () => {
    h.outcome = 'failed';
    await enterRequestedStage(level(), true, 4);
    expect(takeRequestedStage('field', 6)).toBeUndefined();
  });
});

describe('grade-1 maths from the child’s own page', () => {
  it('starts for the grade-1 child', async () => {
    expect(await enterHomeLevel('math1', 1)).toBe('entered');
    expect(h.entered).toEqual(['math1']);
  });

  it('stays shut for the grade-3 child, and until its stage is ready', async () => {
    h.learner = 'grade3';
    expect(await enterHomeLevel('math1', 1)).toBe('failed');
    h.learner = 'grade1';
    globalThis.__MATH1_READY__ = undefined;
    expect(await enterHomeLevel('math1', 1)).toBe('failed');
    expect(h.entered).toEqual([]);
  });

  it('knows no other level', async () => {
    expect(await enterHomeLevel('field', 1)).toBe('failed');
    expect(h.entered).toEqual([]);
  });
});
