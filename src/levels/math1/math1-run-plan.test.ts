import { describe, expect, it } from 'vitest';
import { grade1ItemForSkill } from '../../grade1/grade1-item-for-skill';
import { GRADE1_STAGES } from '../../grade1/grade1-stages';
import { type FactKey, skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { answerOf, planGrade1Run, stageSkills } from './math1-run-plan';

type Stats = Record<FactKey, FactStat>;

const learning = (seed: number, stats: Stats = {}, previous: readonly number[] = []) => ({
  stats: () => stats,
  sessionNo: 1,
  rng: mulberry32(seed),
  planSession: () => [],
  record: () => {},
  lastRun: { previous, record: () => {} },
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
const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);

describe('a run of grade-1 maths', () => {
  it.each(GRADE1_STAGES)(
    'of stage $stage asks its own skills, none left out',
    ({ stage, skills }) => {
      const run = planGrade1Run(learning(3), ROUNDS, stage);
      expect(run).toHaveLength(ROUNDS);
      for (const { skillId } of run) expect(skills).toContain(skillId);
      expect(new Set(run.map(({ skillId }) => skillId)).size).toBe(Math.min(skills.length, ROUNDS));
    },
  );

  it('never asks the same question twice, nor one of the run before', () => {
    for (const { stage } of GRADE1_STAGES) {
      let previous: number[] = [];
      for (const seed of SEEDS) {
        const prints = planGrade1Run(learning(seed, {}, previous), ROUNDS, stage).map(({ item }) =>
          itemFingerprint(item),
        );
        expect(new Set(prints).size, `stage ${stage}, seed ${seed}`).toBe(ROUNDS);
        for (const print of prints) expect(previous).not.toContain(print);
        previous = prints;
      }
    }
  });

  it('never lets one answer fit three questions in a row', () => {
    for (const { stage } of GRADE1_STAGES) {
      for (const seed of SEEDS) {
        const answers = planGrade1Run(learning(seed), ROUNDS, stage).map(({ item }) =>
          answerOf(item),
        );
        for (let i = 2; i < answers.length; i++) {
          const three = new Set(answers.slice(i - 2, i + 1));
          expect(three.size, `stage ${stage}, seed ${seed}, question ${i + 1}`).toBeGreaterThan(1);
        }
      }
    }
  });

  it('takes each skill at the step the child has reached in it', () => {
    const skill = GRADE1_STAGES[0]?.skills[0] as string;
    const run = planGrade1Run(learning(5, { [skillKey(skill)]: stat(3) }), ROUNDS, 1);
    for (const plan of run.filter(({ skillId }) => skillId === skill)) expect(plan.tier).toBe(2);
  });
});

describe('the skills of a run', () => {
  const [a, b, c] = ['num-order-1000', 'num-compare-1000', 'num-sequence-1000'] as const;

  it('come weakest first and take turns', () => {
    const stats = { [skillKey(a)]: stat(4), [skillKey(b)]: stat(1), [skillKey(c)]: stat(2) };
    expect(stageSkills([a, b, c], stats, 5)).toEqual([b, c, a, b, c]);
  });

  it('start with the one never played, in the order of the stage', () => {
    expect(stageSkills([a, b], { [skillKey(a)]: stat(1) }, 3)).toEqual([b, a, b]);
    expect(stageSkills([a, b], {}, 2)).toEqual([a, b]);
  });
});

describe('the answer two questions may share', () => {
  it('is what the child gives, whatever stands around it', () => {
    const item = grade1ItemForSkill('g1-count-to-5', mulberry32(3), 1);
    const step = item.steps[0];
    if (step?.kind !== 'choice') throw new Error('expected three numbers to choose from');
    const right = step.options.find(({ correct }) => correct);
    expect(answerOf(item)).toBe(JSON.stringify(right?.label));
  });
});
