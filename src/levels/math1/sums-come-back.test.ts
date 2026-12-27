// "Add within ten" and "take away within ten" ask sums a child should know by heart one day. Played
// again and again, they show every one of them, and the ones that went wrong sooner.
import { describe, expect, it } from 'vitest';
import { sumAsked } from '../../grade1/grade1-item';
import { missedSums, rememberSum } from '../../learning/asked-sums';
import { skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { newFactStat } from '../../learning/leitner-box';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { planGrade1Run } from './math1-run-plan';

const ROUNDS = 8;
const RIGHT = { correct: true, firstTry: true, usedHint: false };
const WRONG = { correct: true, firstTry: false, usedHint: false };

/** Plays a stage run after run; `isRight` says how the child does with a sum in that run. */
function play(
  stage: number,
  runs: number,
  child: number,
  box: number,
  isRight: (sum: string, run: number) => boolean = () => true,
): readonly (readonly string[])[] {
  const key = skillKey(stage === 8 ? 'g1-add-within-10' : 'g1-take-within-10');
  let stat: FactStat = { ...newFactStat(), attempts: 1, box };
  let previous: number[] = [];
  return Array.from({ length: runs }, (_, run) => {
    const plans = planGrade1Run(
      {
        stats: () => ({ [key]: stat }),
        sessionNo: run,
        rng: mulberry32(child * 1000 + run),
        planSession: () => [],
        record: () => {},
        lastRun: { previous, record: () => {} },
      },
      ROUNDS,
      stage,
    );
    const prints = plans.map(({ item }) => itemFingerprint(item));
    for (const print of prints) expect(previous, `run ${run + 1}`).not.toContain(print);
    previous = prints;
    return plans.map(({ item }) => {
      const sum = sumAsked(item) as string;
      stat = rememberSum(stat, sum, isRight(sum, run) ? RIGHT : WRONG);
      return sum;
    });
  });
}

/** "4+0", "0+4", "7−7" and "7−0". */
const hasZero = (sum: string): boolean => {
  const [a, b] = sum.split(/[+−]/).map(Number);
  return a === 0 || b === 0 || (sum.includes('−') && a === b);
};

const CHILDREN = [1, 2, 3, 4, 5, 6];
const STEPS = [1, 3, 5]; // the boxes of the first, second and third step

describe.each([8, 10])('stage %i, played again and again', (stage) => {
  it.each(STEPS)('shows all 66 sums in the first run and twenty more, from box %i', (box) => {
    for (const child of CHILDREN) {
      const sums = new Set(play(stage, 21, child, box).flat());
      expect(sums.size, `child ${child}`).toBeGreaterThanOrEqual(65);
      expect([...sums].filter((sum) => !hasZero(sum)).length, `child ${child}`).toBe(45);
    }
  });

  it.each(STEPS)('asks no sum twice in a run and one with a zero in each, from box %i', (box) => {
    for (const run of CHILDREN.flatMap((child) => play(stage, 12, child, box))) {
      expect(new Set(run).size, run.join(' ')).toBe(ROUNDS);
      expect(run.filter(hasZero).length, run.join(' ')).toBe(1);
    }
  });

  it.each(STEPS)('brings a missed sum back within two runs, from box %i', (box) => {
    for (const child of CHILDREN) {
      const missed = play(stage, 1, child, box)[0]?.filter((_, i) => i < 3) as string[];
      const runs = play(stage, 3, child, box, (sum, run) => run > 0 || !missed.includes(sum));
      const soon = new Set(runs.slice(1).flat());
      for (const sum of missed) expect([...soon], `child ${child}: ${sum}`).toContain(sum);
    }
  });

  it('does not let missed sums take over a run', () => {
    const first = play(stage, 1, 1, 1)[0] as readonly string[];
    const runs = play(stage, 3, 1, 1, (_, run) => run > 0);
    const back = runs[2]?.filter((sum) => first.includes(sum)) ?? [];
    expect(back.length).toBeGreaterThanOrEqual(3);
    expect(back.length).toBeLessThanOrEqual(4);
    expect(first).not.toContain(runs[2]?.[0]);
  });

  it('forgets nothing it was told', () => {
    const stat = rememberSum(rememberSum(newFactStat(), '3+4', WRONG), '2+2', RIGHT);
    expect(missedSums(stat)).toEqual(['3+4']);
  });
});
