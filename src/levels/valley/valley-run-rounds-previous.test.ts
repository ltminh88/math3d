// A valley run draws around the previous run: the first round must not come
// back as the plain plan dealt it.
import { describe, expect, it } from 'vitest';
import { skillKey } from '../../learning/fact-key';
import type { LastRun } from '../../learning/last-run-items';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { must } from '../shared/level-controller-test-harness';
import type { LevelDefinition, LevelLearning } from '../shared/level-types';
import { planValleyRunRounds } from './valley-stage-plan';

const SKILLS = [
  'geo-midpoint',
  'geo-midpoint-length',
  'geo-circle-parts',
  'geo-radius-diameter',
  'geo-right-angle',
  'geo-count-right-angles',
  'geo-shape-classify',
  'geo-shape-count',
  'geo-solid-identify',
  'geo-solid-parts',
];
const FACTS = SKILLS.map(skillKey);
const definition = { tables: [2, 3, 4, 5, 6, 7, 8, 9], rounds: 6 } as unknown as LevelDefinition;

function learning(seed = 5, lastRun?: LastRun): LevelLearning {
  return {
    stats: () => ({}),
    sessionNo: 3,
    planSession: () => [...FACTS],
    record: () => {},
    rng: mulberry32(seed),
    lastRun,
  } as unknown as LevelLearning;
}

describe('planValleyRunRounds draws around the previous run', () => {
  it('the first round avoids the plain first item', () => {
    const plain = planValleyRunRounds(learning(5), definition, 1);
    const fps = plain.map((r) => itemFingerprint(r.item));
    const drawn = planValleyRunRounds(
      learning(5, { previous: [fps[0] as number], record: () => {} }),
      definition,
      1,
    );
    expect(itemFingerprint(must(drawn[0], 'first round').item)).not.toBe(fps[0]);
  });
});
