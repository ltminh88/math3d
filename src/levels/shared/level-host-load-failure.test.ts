// A level whose file does not arrive ends like every other one: what waited for its end comes.
import { afterEach, expect, it, vi } from 'vitest';
import { setLevelExitTarget } from './level-exit-target';
import { LevelHost, type LevelHostPorts } from './level-host';
import type { LevelDefinition } from './level-types';

afterEach(() => {
  setLevelExitTarget('world');
  vi.restoreAllMocks();
});

it('a level that cannot be fetched brings the page of the stages that waited for its end', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const world = { suspend: vi.fn(), resume: vi.fn() };
  const host = new LevelHost({ world } as unknown as LevelHostPorts);
  let lost: (reason: Error) => void = () => {};
  const load = () => new Promise<never>((_, reject) => (lost = reject));
  const entering = host.enter({ id: 'field', load } as unknown as LevelDefinition);
  let runningWhenShown: boolean | undefined;
  const showHome = vi.fn(() => (runningWhenShown = host.running));
  setLevelExitTarget('english-home', showHome);
  lost(new Error('offline'));
  expect(await entering).toBe('failed');
  expect(showHome).toHaveBeenCalledTimes(1);
  expect(runningWhenShown).toBe(false);
  expect(world.suspend).not.toHaveBeenCalled();
});
