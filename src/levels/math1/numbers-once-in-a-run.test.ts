import { describe, expect, it } from 'vitest';
import type { Grade1Item } from '../../grade1/grade1-item';
import { skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { planGrade1Run } from './math1-run-plan';

const ROUNDS = 8;
const RUNS = Array.from({ length: 400 }, (_, i) => i + 1);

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

/** The questions of one run, played by a child who has reached this box in the skill. */
function runOf(stage: number, skill: string, seed: number, box: number): Grade1Item[] {
  const stats = { [skillKey(skill)]: atBox(box) };
  const learning = {
    stats: () => stats,
    sessionNo: 1,
    rng: mulberry32(seed),
    planSession: () => [],
    record: () => {},
    lastRun: { previous: [], record: () => {} },
  };
  return planGrade1Run(learning, ROUNDS, stage).map(({ item }) => item as unknown as Grade1Item);
}

/** What the picture shows: two groups are the same two whichever stands first. */
function numbersShown({ scene }: Grade1Item): string {
  if (scene?.kind === 'g1-two-groups') return [scene.first, scene.second].sort().join('+');
  if (scene?.kind === 'g1-take-away') return `${scene.count}−${scene.taken}`;
  throw new Error('no picture of two numbers');
}

const nothingLeft = ({ scene }: Grade1Item): boolean =>
  scene?.kind === 'g1-take-away' && scene.count === scene.taken;

describe('a run of questions with a picture of two numbers', () => {
  const stages = [
    [7, 'g1-join-groups'],
    [9, 'g1-take-some-away'],
    [12, 'g1-picture-story'],
  ] as const;

  // "6 fish, 4 swim away" and "6 strawberries, 4 are taken" are one sum for a child who remembers.
  it.each(stages)('of stage %i asks no two numbers twice', (stage, skill) => {
    for (const box of [1, 3, 5])
      for (const seed of RUNS) {
        const numbers = runOf(stage, skill, seed, box).map(numbersShown);
        expect(new Set(numbers).size, `box ${box}, run ${seed}: ${numbers.join(' ')}`).toBe(ROUNDS);
      }
  });

  it.each(stages)('of stage %i leaves nothing over once at most', (stage, skill) => {
    let met = 0;
    for (const box of [1, 3, 5])
      for (const seed of RUNS) {
        const empty = runOf(stage, skill, seed, box).filter(nothingLeft).length;
        expect(empty, `box ${box}, run ${seed}`).toBeLessThanOrEqual(1);
        met += empty;
      }
    if (stage !== 7) expect(met).toBeGreaterThan(100);
  });
});
