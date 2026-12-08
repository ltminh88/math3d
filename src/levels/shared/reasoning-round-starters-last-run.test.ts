// The field, forest, city and tower reasoning rounds hand the stage's last run to
// the shared panel, whose flow records the round's item as the round shows.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LastRun } from '../../learning/last-run-items';
import { startCityReasoningRound } from '../city/city-compare-round';
import { startFieldReasoningRound } from '../field/field-reasoning-round';
import { startForestReasoningRound } from '../forest/forest-remainder-round';
import { startTowerReasoningFloor } from '../tower/tower-expression-floor';
import type { LevelContext } from './level-types';
import type { ReasoningRoundPlan } from './reasoning-round-slot';

const { mount } = vi.hoisted(() => ({
  mount: vi.fn((_options: unknown) => ({ destroy: () => {} })),
}));
vi.mock('./reasoning-round-panel', () => ({ mountReasoningRound: mount }));

const lastRun: LastRun = { previous: [], record: vi.fn() };
const ctx = {
  ui: {},
  audio: {},
  announce: vi.fn(),
  disposer: { signal: new AbortController().signal },
  learning: { record: vi.fn(), lastRun },
} as unknown as LevelContext;
const plan = { skillId: 'wp-times-then-add', tier: 1, factKey: 'sk:wp-times-then-add', item: {} };
const reasoning = plan as unknown as ReasoningRoundPlan;
const run = { reasoning, total: 5 } as never;
const ts = ((key: string) => key) as never;
const levelPanel = () => ({ pad: { destroy: vi.fn() }, hide: vi.fn(), say: vi.fn() }) as never;
const controller = { tally: { add: vi.fn() } } as never;

const handedTheLastRun = () =>
  expect(mount).toHaveBeenCalledWith(expect.objectContaining({ plan: reasoning, lastRun }));

describe("old levels' reasoning rounds and the stage's last run", () => {
  beforeEach(() => mount.mockClear());

  it('field hands its last run to the panel', () => {
    const hud = { panel: { hidden: false }, speak: vi.fn() } as never;
    const tally = { score: () => ({ total: 5 }), add: vi.fn() } as never;
    startFieldReasoningRound(ctx, hud, reasoning, tally, () => {});
    handedTheLastRun();
  });

  it('forest hands its last run to the panel', () => {
    const tally = { add: vi.fn() } as never;
    startForestReasoningRound(ctx, ts, levelPanel(), run, { xp: 0, coins: 0 }, () => {}, tally);
    handedTheLastRun();
  });

  it('city hands its last run to the panel', () => {
    startCityReasoningRound(ctx, ts, levelPanel(), controller, run, () => {});
    handedTheLastRun();
  });

  it('tower hands its last run to the panel', () => {
    const hooks = { onFloorDone: () => {}, onNext: () => {} };
    startTowerReasoningFloor(ctx, ts, levelPanel(), controller, run, hooks);
    handedTheLastRun();
  });
});
