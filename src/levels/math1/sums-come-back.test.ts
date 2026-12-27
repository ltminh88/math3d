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
  box: number | ((run: number) => number),
  isRight: (sum: string, run: number) => boolean = () => true,
): readonly (readonly string[])[] {
  const key = skillKey(stage === 8 ? 'g1-add-within-10' : 'g1-take-within-10');
  let stat: FactStat = { ...newFactStat(), attempts: 1 };
  let previous: number[] = [];
  let read: string[] = [];
  return Array.from({ length: runs }, (_, run) => {
    stat = { ...stat, box: typeof box === 'number' ? box : box(run) };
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
    const stories = plans.map(({ item }) => JSON.stringify(item.story));
    for (const story of stories) expect(read, `run ${run + 1}`).not.toContain(story);
    read = stories;
    previous = plans.map(({ item }) => itemFingerprint(item));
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
  it.each(STEPS)('shows 65 of the 66 sums at least in 21 runs, from box %i', (box) => {
    for (const child of CHILDREN) {
      const sums = new Set(play(stage, 21, child, box).flat());
      expect(sums.size, `child ${child}`).toBeGreaterThanOrEqual(65);
      expect([...sums].filter((sum) => !hasZero(sum)).length, `child ${child}`).toBe(45);
    }
  });

  it('repeats no question of the run before for a child who moves up between them', () => {
    const missesSome = (sum: string): boolean => sum.length % 2 === 0 || !/[357]/.test(sum);
    for (const child of CHILDREN) play(stage, 8, child, (run) => 1 + (run % 5), missesSome);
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

  it.each(STEPS)(
    'asks at most three missed sums in a run, none beside another, from box %i',
    (box) => {
      const isHard = (sum: string): boolean => Number(sum[0]) % 2 === 1;
      for (const child of CHILDREN) {
        const missed = new Set<string>();
        for (const [run, sums] of play(stage, 24, child, box, (sum) => !isHard(sum)).entries()) {
          const again = sums.map((sum) => missed.has(sum) && !hasZero(sum));
          const where = `child ${child}, run ${run + 1}: ${sums.join(' ')}`;
          expect(again.filter(Boolean).length, where).toBeLessThanOrEqual(3);
          expect(again[0], where).toBe(false);
          expect(
            again.some((one, i) => one && again[i + 1]),
            where,
          ).toBe(false);
          for (const sum of sums) if (isHard(sum)) missed.add(sum);
        }
      }
    },
  );

  it('forgets nothing it was told', () => {
    const stat = rememberSum(rememberSum(newFactStat(), '3+4', WRONG), '2+2', RIGHT);
    expect(missedSums(stat)).toEqual(['3+4']);
  });
});
