// Whole runs of the stages whose questions used to come back in another dress: counting to ten,
// where the empty frame could be asked again and again, and to twenty, where the same sticks
// returned as a sum and as a missing part. A run now meets each of those once.
import { describe, expect, it } from 'vitest';
import type { Grade1Item } from '../../grade1/grade1-item';
import { grade1ItemForSkill } from '../../grade1/grade1-item-for-skill';
import { type FactKey, skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { planGrade1Run } from './math1-run-plan';

type Stats = Record<FactKey, FactStat>;

const learning = (seed: number, stats: Stats = {}) => ({
  stats: () => stats,
  sessionNo: 1,
  rng: mulberry32(seed),
  planSession: () => [],
  record: () => {},
  lastRun: { previous: [], record: () => {} },
});

const stat = (box: number): FactStat => ({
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

const ROUNDS = 8;
const SEEDS = Array.from({ length: 120 }, (_, i) => i + 1);
const itemsOf = (stage: number, seed: number, stats: Stats = {}): Grade1Item[] =>
  planGrade1Run(learning(seed, stats), ROUNDS, stage).map(({ item }) => item as Grade1Item);

describe('a whole run, against repeats in another dress', () => {
  it('asks the empty frame once at most in a run of counting to ten', () => {
    let emptyMet = 0;
    for (const seed of SEEDS) {
      const items = itemsOf(2, seed);
      const empty = items.filter(
        (item) => item.scene?.kind === 'g1-ten-frame' && item.scene.count === 0,
      );
      expect(empty.length, `seed ${seed}`).toBeLessThanOrEqual(1);
      expect(items.filter((item) => item.rare).length, `seed ${seed}`).toBeLessThanOrEqual(1);
      emptyMet += empty.length;
    }
    expect(emptyMet).toBeGreaterThan(0);
  });

  it('marks the empty frame rare at the first tier, and nothing else there', () => {
    let empty = 0;
    for (const seed of SEEDS) {
      const item = grade1ItemForSkill('g1-count-to-10', mulberry32(seed), 1);
      const isEmpty = item.scene?.kind === 'g1-ten-frame' && item.scene.count === 0;
      if (isEmpty) empty++;
      expect(item.rare === true, `seed ${seed}`).toBe(isEmpty);
    }
    expect(empty).toBeGreaterThan(0);
  });

  it('never brings the same sticks back in a run of to twenty, at any tier', () => {
    for (const box of [1, 3, 5]) {
      const stats = { [skillKey('g1-to-twenty')]: stat(box) };
      for (const seed of SEEDS) {
        const totals = itemsOf(13, seed, stats).flatMap((item) =>
          item.scene?.kind === 'g1-bundles' ? [item.scene.tens * 10 + item.scene.ones] : [],
        );
        expect(new Set(totals).size, `box ${box} seed ${seed}: ${totals}`).toBe(totals.length);
      }
    }
  });

  it('remembers every stick question by the same sticks, whatever it asks', () => {
    const forms = new Set<string>();
    for (const tier of [1, 2, 3] as const)
      for (const seed of SEEDS) {
        const item = grade1ItemForSkill('g1-to-twenty', mulberry32(seed), tier);
        if (item.scene?.kind !== 'g1-bundles') continue;
        forms.add(item.story.key);
        const total = item.scene.tens * 10 + item.scene.ones;
        expect(item.numbers, `${item.story.key} seed ${seed}`).toBe(`sticks:${total}`);
      }
    expect(forms.size).toBeGreaterThanOrEqual(3);
  });
});
