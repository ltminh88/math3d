// A workshop round draws around the skill's `seen` list: the plain draw for a
// seed must not come back when its fingerprint is already seen.
import { describe, expect, it } from 'vitest';
import { skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { must } from '../shared/level-controller-test-harness';
import { planWorkshopRounds } from './workshop-round-plan';

const stat = (box: number, attempts = 3): FactStat =>
  ({ box, attempts, correct: 2, totalMs: 9000, lastSeenSession: 1 }) as unknown as FactStat;

describe('planWorkshopRounds avoids the skill seen list', () => {
  it('skips the plain draw when its fingerprint is seen', () => {
    const plain = planWorkshopRounds(['meas-area-count'], {}, mulberry32(7));
    const fp = itemFingerprint(must(plain[0], 'workshop round').item);
    const stats = {
      [skillKey('meas-area-count')]: { ...stat(1), seen: [fp] },
    };
    const drawn = planWorkshopRounds(['meas-area-count'], stats, mulberry32(7));
    expect(itemFingerprint(must(drawn[0], 'workshop round').item)).not.toBe(fp);
  });
});
