// The stages a child may play: whole blocks only, opened from the first stage on, and every
// open stage can deal a full run at each of the three steps a child may stand on in it.
import { describe, expect, it } from 'vitest';
import { skillKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { mulberry32 } from '../learning/seeded-rng';
import { planGrade1Run } from '../levels/math1/math1-run-plan';
import { GRADE1_BLOCKS, GRADE1_READY_STAGES, GRADE1_STAGES } from './grade1-stages';

const ROUNDS = 8;
/** The Leitner box that puts a skill on each step: 1-2, 3-4, then 5. */
const BOX_OF_STEP = [1, 3, 5] as const;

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

describe('the stages of grade-1 maths a child may play', () => {
  it('start at the first stage and climb without a repeat', () => {
    expect(GRADE1_READY_STAGES[0]).toBe(1);
    expect([...GRADE1_READY_STAGES]).toEqual(
      [...new Set(GRADE1_READY_STAGES)].sort((a, b) => a - b),
    );
  });

  it('open whole blocks only, never part of one', () => {
    for (const { block, from, to } of GRADE1_BLOCKS) {
      const open = GRADE1_READY_STAGES.filter((stage) => stage >= from && stage <= to);
      expect([0, to - from + 1], `block ${block}`).toContain(open.length);
    }
  });

  it('deal a run of eight questions at every step of every open stage', () => {
    for (const stage of GRADE1_READY_STAGES) {
      const skills = GRADE1_STAGES.find((row) => row.stage === stage)?.skills ?? [];
      for (const [step, box] of BOX_OF_STEP.entries()) {
        const stats = Object.fromEntries(skills.map((id) => [skillKey(id), stat(box)]));
        const learning = {
          stats: () => stats,
          sessionNo: 1,
          rng: mulberry32(stage * 10 + step),
          planSession: () => [],
          record: () => {},
          lastRun: { previous: [], record: () => {} },
        };
        const run = planGrade1Run(learning, ROUNDS, stage);
        expect(run, `stage ${stage}, step ${step + 1}`).toHaveLength(ROUNDS);
        for (const plan of run) {
          expect(plan.tier, `stage ${stage}, step ${step + 1}`).toBe(step + 1);
          expect(skills).toContain(plan.skillId);
          expect(plan.item.steps.length).toBeGreaterThan(0);
        }
      }
    }
  });
});
