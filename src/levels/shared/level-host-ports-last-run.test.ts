// Each level run opens the last-run list of its own stage and hands it to the
// level: one scope per child, level and stage (`${profile}:level:${levelId}:${stage}`).
import { describe, expect, it, vi } from 'vitest';
import type { LevelDefinition } from './level-types';

const begin = vi.fn((scope: string) => ({ scope, previous: [] as number[], record: vi.fn() }));

vi.mock('../../learning/last-run-items', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../learning/last-run-items')>()),
  lastRunItems: { begin: (scope: string) => begin(scope) },
}));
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
    nextSessionNo: () => 7,
    getSnapshot: () => ({
      profile: { id: 'vu' },
      factStats: {},
      levelProgress: { forest: { completedAt: 5, stageStars: [3, 2] } },
    }),
  }),
}));

vi.stubGlobal('matchMedia', () => ({ matches: false }));

const { createLevelHostPorts } = await import('./level-host-ports');
const { requestStage } = await import('./level-stage-override');

const world = { renderer: { domElement: {} } } as unknown as Parameters<
  typeof createLevelHostPorts
>[0];

function open(id: string) {
  const definition = { id, tables: [3], stages: 6 } as unknown as LevelDefinition;
  return createLevelHostPorts(world).openRun(definition, { onDispose: vi.fn() } as never, vi.fn());
}

describe("level host: the stage's last run", () => {
  it('a run opens the scope of its child, level and stage and hands the list to the level', () => {
    begin.mockClear();
    const run = open('field');
    expect(begin.mock.calls).toEqual([['vu:level:field:1']]);
    expect(run.context.learning.lastRun).toBe(begin.mock.results[0]?.value);
  });

  it('the next uncompleted stage is the scope: forest stages 1-2 done, so stage 3', () => {
    begin.mockClear();
    open('forest');
    expect(begin.mock.calls).toEqual([['vu:level:forest:3']]);
  });

  it('a replay picked on the map opens that stage, not the next one', () => {
    begin.mockClear();
    requestStage('forest', 1);
    open('forest');
    expect(begin.mock.calls).toEqual([['vu:level:forest:1']]);
  });
});
