// A child who moves up or down a tier between runs must not meet the very question of the run
// before, whichever tier it was asked at then.
import { describe, expect, it } from 'vitest';
import { skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { planGrade1Run } from './math1-run-plan';

const atBox = (box: number): FactStat => ({
  attempts: 4,
  correct: 4,
  totalMs: 4000,
  box,
  lastSeenSession: 1,
  lastSeenAt: 1,
  streak: 1,
  fluent: false,
  errs: [],
});

function runOf(seed: number, box: number, previous: readonly number[]) {
  const stats = { [skillKey('g1-picture-story')]: atBox(box) };
  const learning = {
    stats: () => stats,
    sessionNo: 1,
    rng: mulberry32(seed),
    planSession: () => [],
    record: () => {},
    lastRun: { previous, record: () => {} },
  };
  return planGrade1Run(learning, 8, 12).map(({ item }) => item);
}

describe('the run after a tier change', () => {
  it('never repeats a question of the run before, at any tier', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const before = runOf(seed, 1, []).map((item) => itemFingerprint(item));
      for (const box of [3, 5]) {
        const after = runOf(seed + 100_000, box, before);
        for (const item of after)
          for (const tier of [1, 2, 3] as const)
            expect(before, `seed ${seed} box ${box}`).not.toContain(
              itemFingerprint({ ...item, tier }),
            );
      }
    }
  });
});
