// The done card shows the one-time completion bonus from `firstCompletion`. The bonus belongs to
// stage 1, but the workbooks open their stages from the main book's progress, so a child can
// finish a later stage first: that run pays no bonus, and its card must not promise one.
import { describe, expect, it, vi } from 'vitest';
import type { LevelDefinition } from './level-types';

const levelProgress: Record<string, { completedAt: number }> = {};

vi.mock('./level-run-ui', () => ({
  mountLevelRunUi: () => ({ root: {} as HTMLElement, unmount: vi.fn() }),
}));
vi.mock('../../ui/game-state', () => ({ gameState: { audio: {} } }));
vi.mock('../../ui/hud', () => ({ refreshHud: vi.fn() }));
vi.mock('../../ui/kit/aria-announcer', () => ({ announce: vi.fn() }));
vi.mock('../../ui/toast-and-persist', () => ({ showToast: vi.fn() }));
vi.mock('../../ui/progress-sync', () => ({
  commitLevelRun: vi.fn(),
  connectedStore: () => ({
    nextSessionNo: () => 1,
    getSnapshot: () => ({ profile: { id: 'p1' }, factStats: {}, levelProgress }),
  }),
}));

vi.stubGlobal('matchMedia', () => ({ matches: false }));

const { createLevelHostPorts } = await import('./level-host-ports');
const { requestStage } = await import('./level-stage-override');

const world = { renderer: { domElement: {} } } as unknown as Parameters<
  typeof createLevelHostPorts
>[0];

const openStage = (stage: number) => {
  const definition = { id: 'look-wb', tables: [], stages: 3 } as unknown as LevelDefinition;
  requestStage('look-wb', stage);
  const run = createLevelHostPorts(world).openRun(
    definition,
    { onDispose: vi.fn() } as never,
    vi.fn(),
  );
  expect(run.context.stage).toBe(stage);
  return run.context;
};

describe('the first completion of a level whose later stage came first', () => {
  it('is not promised by stage 2, however often it is played', () => {
    expect(openStage(2).firstCompletion).toBe(false);
    levelProgress['look-wb'] = { completedAt: 0 };
    expect(openStage(2).firstCompletion).toBe(false);
  });

  it('is promised by stage 1 until stage 1 is done', () => {
    levelProgress['look-wb'] = { completedAt: 0 };
    expect(openStage(1).firstCompletion).toBe(true);
    levelProgress['look-wb'] = { completedAt: 5 };
    expect(openStage(1).firstCompletion).toBe(false);
  });
});
