import { describe, expect, it } from 'vitest';
import { createItemPlanner, type PlannedRound } from './item-planner';

const SKILLS = ['en-letters-a-d', 'en-sounds-a-d', 'en-words-a-d'] as const;
const EXTRA = {
  'en-letters-a-d': ['case-pair'],
  'en-words-a-d': ['true-false', 'spell-letters'],
} as const;

function plan(seed: number, rounds: number, withExtra: boolean): PlannedRound[] {
  const planner = createItemPlanner({
    skills: [...SKILLS],
    stats: {},
    seed,
    rounds,
    ...(withExtra ? { extraKinds: EXTRA } : {}),
  });
  const out: PlannedRound[] = [];
  let last: PlannedRound | null = null;
  for (let i = 0; i < rounds; i++) {
    last = planner.next(last);
    out.push(last);
  }
  return out;
}

describe('item planner extra kinds', () => {
  it('without the option the plan is exactly the old kinds', () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const round of plan(seed, 10, false)) {
        expect(round.extraKind).toBeUndefined();
        expect(['letter-pick', 'listen-pick-picture', 'match-pairs']).toContain(round.kind);
      }
    }
  });

  it('extra kinds appear, at most half the rounds', () => {
    let seen = 0;
    for (let seed = 1; seed <= 50; seed++) {
      const rounds = plan(seed, 10, true);
      const extra = rounds.filter((r) => r.extraKind !== undefined);
      expect(extra.length).toBeLessThanOrEqual(5);
      seen += extra.length;
      for (const round of extra) {
        if (round.extraKind === 'spell-letters') expect(round.kind).toBe('order-words');
        else expect(round.kind).toBe(round.extraKind);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('never repeats the same skill and kind back to back', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const rounds = plan(seed, 10, true);
      for (let i = 1; i < rounds.length; i++) {
        const a = rounds[i - 1] as PlannedRound;
        const b = rounds[i] as PlannedRound;
        expect(`${b.skillId}/${b.kind}/${b.extraKind ?? ''}`).not.toBe(
          `${a.skillId}/${a.kind}/${a.extraKind ?? ''}`,
        );
      }
    }
  });
});
