// A garden round draws around the skill's `seen` list: the plain draw for a
// seed must not come back when its fingerprint is already seen.
import { describe, expect, it } from 'vitest';
import { skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { buildGardenItem, drawGardenItem } from './garden-item-draw';

const stat = (box: number, attempts = 3): FactStat =>
  ({ box, attempts, correct: 2, totalMs: 9000, lastSeenSession: 1 }) as unknown as FactStat;

describe('drawGardenItem avoids the skill seen list', () => {
  it('skips the plain draw when its fingerprint is seen', () => {
    const skillId = 'pattern-add';
    const plain = buildGardenItem(skillId, mulberry32(5), 1);
    const stats = {
      [skillKey(skillId)]: { ...stat(1), seen: [itemFingerprint(plain)] },
    };
    const drawn = drawGardenItem(skillId, mulberry32(5), 1, stats);
    expect(itemFingerprint(drawn)).not.toBe(itemFingerprint(plain));
  });
});
