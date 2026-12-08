// Two profiles keep separate Milo scopes: one child's previous run never
// steers the other child's questions. The scope is `${profile}:milo`, not
// a shared "milo".
import { describe, expect, it } from 'vitest';
import type { FactKey } from '../learning/fact-key';
import { createLastRunItems } from '../learning/last-run-items';
import { miloFactFingerprint } from './milo-bridge-pick';
import { createMiloBridgeRun } from './milo-bridge-run';

describe('createMiloBridgeRun', () => {
  it('two profiles keep separate scopes', () => {
    const items = createLastRunItems(null);
    const run = createMiloBridgeRun(items);
    const keys = ['mul:2x3', 'mul:2x4', 'mul:2x5'] as FactKey[];
    const fps = keys.map(miloFactFingerprint);

    run.beginIfNeeded('minh', true);
    for (const key of keys) run.record({ factKey: key });
    expect(run.avoid).toBeUndefined();

    run.beginIfNeeded('minh', true);
    expect(run.avoid).toEqual(fps);

    run.beginIfNeeded('linh', true);
    expect(run.avoid).toBeUndefined();

    run.beginIfNeeded('minh', true);
    expect(run.avoid).toEqual(fps);
  });
});
