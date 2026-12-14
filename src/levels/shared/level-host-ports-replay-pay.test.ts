// A level run opens its replay pay gate for its own stage, marks the play on each recorded
// answer, and ends the gate on close — even when unmounting the overlay throws.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { levelPlayKey } from '../../learning/replay-pay';
import type { LevelDefinition } from './level-types';

const unmount = vi.fn();
const gate = { half: false, played: vi.fn(() => Promise.resolve()), end: vi.fn() };
const openReplayPayGate = vi.fn((_store: unknown, _key: string) => gate);

vi.mock('./level-run-ui', () => ({
  mountLevelRunUi: () => ({ root: {} as HTMLElement, unmount }),
}));
vi.mock('../../ui/replay-pay-gate', () => ({
  openReplayPayGate: (store: unknown, key: string) => openReplayPayGate(store, key),
}));
vi.mock('../../ui/game-state', () => ({ gameState: { audio: {} } }));
vi.mock('../../ui/hud', () => ({ refreshHud: vi.fn() }));
vi.mock('../../ui/kit/aria-announcer', () => ({ announce: vi.fn() }));
vi.mock('../../ui/toast-and-persist', () => ({ showToast: vi.fn() }));
vi.mock('../../ui/progress-sync', () => ({
  commitLevelRun: vi.fn(() => Promise.resolve(undefined)),
  connectedStore: () => ({
    nextSessionNo: () => 1,
    getSnapshot: () => ({ profile: { id: 'p1' }, factStats: {}, levelProgress: {} }),
  }),
}));

vi.stubGlobal('matchMedia', () => ({ matches: false }));

const { createLevelHostPorts } = await import('./level-host-ports');

const world = { renderer: { domElement: {} } } as unknown as Parameters<
  typeof createLevelHostPorts
>[0];
const open = (id: string) =>
  createLevelHostPorts(world).openRun(
    { id, tables: [2] } as unknown as LevelDefinition,
    { onDispose: vi.fn() } as never,
    vi.fn(),
  );
const answer = {
  factKey: 'mul:2x3',
  ms: 1000,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
} as const;

beforeEach(() => {
  vi.clearAllMocks();
  unmount.mockImplementation(() => {});
});

describe('level host ports: replay pay wiring', () => {
  it("opens the gate for the run's own level and stage", () => {
    const run = open('forest');
    expect(openReplayPayGate).toHaveBeenCalledOnce();
    expect(openReplayPayGate.mock.calls[0]?.[1]).toBe(levelPlayKey('forest', run.context.stage));
  });

  it('marks the play on a recorded answer and ends the gate on close', () => {
    const run = open('field');
    expect(gate.played).not.toHaveBeenCalled();
    run.context.learning.record(answer);
    expect(gate.played).toHaveBeenCalledOnce();
    run.close({ completed: false });
    expect(gate.end).toHaveBeenCalledOnce();
  });

  it('a no-coins run with the first-clear bonus toasts both without contradicting', async () => {
    const { commitLevelRun } = await import('../../ui/progress-sync');
    const { showToast } = await import('../../ui/toast-and-persist');
    const { trp } = await import('../../ui/replay-pay-strings');
    vi.mocked(commitLevelRun).mockResolvedValue({
      xp: 60,
      coins: 10,
      levels: { cave: { stars: 3, bestScore: 10 } },
    } as never);
    (gate as { tier?: string }).tier = 'none';
    const run = open('cave');
    run.context.learning.record(answer);
    run.close({ completed: true });
    await vi.waitFor(() => expect(showToast).toHaveBeenCalled());
    const toast = vi.mocked(showToast).mock.calls.at(-1)?.[0] ?? '';
    expect(toast).toContain('+10');
    expect(toast).toContain(trp('noCoinsNote'));
    expect(trp('noCoinsNote')).toContain('các câu trả lời');
    delete (gate as { tier?: string }).tier;
  });

  it('ends the gate even when unmounting the overlay throws', () => {
    unmount.mockImplementation(() => {
      throw new Error('unmount failed');
    });
    const run = open('city');
    expect(() => run.close({ completed: false })).toThrow('unmount failed');
    expect(gate.end).toHaveBeenCalledOnce();
  });
});
