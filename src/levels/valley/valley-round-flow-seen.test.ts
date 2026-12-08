// A valley round draws around the skill's `seen` list: the plain draw for a
// seed must not come back when its fingerprint is already seen.
import { describe, expect, it } from 'vitest';
import { skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { must } from '../shared/level-controller-test-harness';
import { buildValleyRounds } from './valley-round-flow';

const stat = (box: number, attempts = 3): FactStat =>
  ({ box, attempts, correct: 2, totalMs: 9000, lastSeenSession: 1 }) as unknown as FactStat;

describe('buildValleyRounds avoids the skill seen list', () => {
  it('skips the plain draw when its fingerprint is seen', () => {
    const specs = [{ skillId: 'geo-midpoint', tier: 1 as const }];
    const plain = buildValleyRounds(specs, mulberry32(4));
    const fp = itemFingerprint(must(plain[0], 'valley round').item);
    const stats = {
      [skillKey('geo-midpoint')]: { ...stat(1), seen: [fp] },
    };
    const drawn = buildValleyRounds(specs, mulberry32(4), stats);
    expect(itemFingerprint(must(drawn[0], 'valley round').item)).not.toBe(fp);
  });
});
