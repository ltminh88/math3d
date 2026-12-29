// A whole Vietnamese run: eight questions, kinds taking turns, no word
// asked twice, nothing from the run before.
import { describe, expect, it } from 'vitest';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import type { PracticeItem } from '../../practice/practice-scene';
import { vietItemForStage } from '../../viet1/viet-generators';
import { planStageRun } from '../math1/math1-run-plan';
import { VIET1_STAGES } from './viet1-stages';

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

const learning = (seed: number, stage: number, box: number, previous: number[] = []) => ({
  stats: () => ({ [`sk:viet1-stage${stage}`]: stat(box) }) as never,
  sessionNo: 1,
  rng: mulberry32(seed),
  planSession: () => [],
  record: () => {},
  lastRun: { previous, record: () => {} },
});

describe('a Vietnamese run', () => {
  it('200 runs of every stage at every tier keep the run rules', () => {
    for (const { stage, skills } of VIET1_STAGES)
      for (const box of [0, 2, 4]) {
        let previous: number[] = [];
        for (let seed = 1; seed <= 200; seed++) {
          const learn = learning(seed, stage, box, previous);
          const plan = planStageRun(
            learn,
            8,
            skills,
            (_id, tier) =>
              vietItemForStage(stage, learn.rng, tier, { voice: true }) as unknown as PracticeItem,
          );
          const items = plan.map(({ item }) => item as unknown as { word: string; kind: string });
          expect(items).toHaveLength(8);
          expect(new Set(items.map((item) => item.word)).size).toBe(8);
          for (let i = 1; i < items.length; i++)
            expect(items[i]?.kind, `stage ${stage} seed ${seed}`).not.toBe(items[i - 1]?.kind);
          const prints = plan.map(({ item }) => itemFingerprint(item));
          for (const print of prints) expect(previous).not.toContain(print);
          previous = prints;
        }
      }
  });
});
