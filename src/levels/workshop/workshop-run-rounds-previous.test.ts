// A workshop run draws around the previous run: the first round must not come
// back as the plain plan dealt it.
import { describe, expect, it } from 'vitest';
import type { LastRun } from '../../learning/last-run-items';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { must } from '../shared/level-controller-test-harness';
import type { LevelDefinition, LevelLearning } from '../shared/level-types';
import { planWorkshopRunRounds } from './workshop-round-plan';

const definition = { rounds: 6 } as unknown as LevelDefinition;

function learning(seed = 4, lastRun?: LastRun): LevelLearning {
  return {
    stats: () => ({}),
    sessionNo: 3,
    planSession: () => [],
    record: () => {},
    rng: mulberry32(seed),
    lastRun,
  } as unknown as LevelLearning;
}

describe('planWorkshopRunRounds draws around the previous run', () => {
  it('the first round avoids the plain first item', () => {
    const plain = planWorkshopRunRounds(learning(4), definition, 1);
    const fps = plain.map((r) => itemFingerprint(r.item));
    const drawn = planWorkshopRunRounds(
      learning(4, { previous: [fps[0] as number], record: () => {} }),
      definition,
      1,
    );
    expect(itemFingerprint(must(drawn[0], 'first round').item)).not.toBe(fps[0]);
  });
});
