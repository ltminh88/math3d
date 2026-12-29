// A run of eight questions in the shapes stages goes round what there is to ask about:
// every flat shape is counted and named, no question repeats the words of the one before
// it, and the counting answers do not pile up on one number. Without the turns a run
// takes in the run plan, these runs miss shapes and repeat themselves.
import { describe, expect, it } from 'vitest';
import { skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { planGrade1Run } from '../../levels/math1/math1-run-plan';
import type { Grade1Item } from '../grade1-item';
import { GRADE1_STAGES } from '../grade1-stages';
import { renderGrade1Prompt } from '../grade1-words';

const ROUNDS = 8;
const RUNS = 200;
/** The Leitner box that puts a skill on each step: 1-2, 3-4, then 5. */
const BOX_OF_STEP = [1, 3, 5] as const;
const SHAPES = ['triangle', 'square', 'rectangle', 'circle'] as const;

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

/** Two hundred runs of one stage at one step, each from its own seed. */
const RUN_CACHE = new Map<string, Grade1Item[][]>();

function runsOf(stage: number, tier: number): Grade1Item[][] {
  const known = RUN_CACHE.get(`${stage}:${tier}`);
  if (known) return known;
  const skills = GRADE1_STAGES.find((row) => row.stage === stage)?.skills ?? [];
  const stats = Object.fromEntries(
    skills.map((id) => [skillKey(id), stat(BOX_OF_STEP[tier - 1] as number)]),
  );
  const runs = Array.from({ length: RUNS }, (_one, seed) => {
    const learning = {
      stats: () => stats,
      sessionNo: 1,
      rng: mulberry32(seed * 7919 + stage * 131 + tier),
      planSession: () => [],
      record: () => {},
      lastRun: { previous: [], record: () => {} },
    };
    return planGrade1Run(learning, ROUNDS, stage).map(({ item }) => item as Grade1Item);
  });
  RUN_CACHE.set(`${stage}:${tier}`, runs);
  return runs;
}

const countedShape = (item: Grade1Item): string =>
  (item.scene as { asked?: string } | undefined)?.asked ?? '';

describe('a run in the shapes stages', () => {
  it.each([22, 23])(
    'of stage %i asks about all four flat shapes, none over three times',
    (stage) => {
      for (const tier of [1, 2, 3])
        for (const [seed, run] of runsOf(stage, tier).entries()) {
          const shapes = run.map((item) => (stage === 22 ? item.asks?.[0] : countedShape(item)));
          for (const shape of SHAPES) {
            const times = shapes.filter((one) => one === shape).length;
            expect(times, `stage ${stage}, step ${tier}, run ${seed}, ${shape}`).toBeGreaterThan(0);
            expect(
              times,
              `stage ${stage}, step ${tier}, run ${seed}, ${shape}`,
            ).toBeLessThanOrEqual(3);
          }
        }
    },
  );

  it.each([22, 23, 24, 25])('of stage %i never asks the same words twice in a row', (stage) => {
    for (const tier of [1, 2, 3])
      for (const [seed, run] of runsOf(stage, tier).entries()) {
        const words = run.map((item) => renderGrade1Prompt(item.story));
        for (let at = 1; at < words.length; at++)
          expect(words[at], `stage ${stage}, step ${tier}, run ${seed}`).not.toBe(words[at - 1]);
      }
  });

  it('of stage 24 at the first step asks all four of its questions', () => {
    for (const [seed, run] of runsOf(24, 1).entries()) {
      const asked = new Set(run.map((item) => item.asks?.[0]));
      expect(asked, `run ${seed}`).toEqual(
        new Set(['solid:cube', 'solid:box', 'thing:cube', 'thing:box']),
      );
    }
  });

  it('of stage 25 asks what is in the middle at most twice', () => {
    for (const tier of [1, 2, 3])
      for (const [seed, run] of runsOf(25, tier).entries()) {
        const middle = run.filter((item) => item.story.key === 'whichBetween').length;
        expect(middle, `step ${tier}, run ${seed}`).toBeLessThanOrEqual(2);
      }
  });

  it('of stage 23 spreads its counting answers over the numbers', () => {
    for (const tier of [1, 2, 3]) {
      const answers = new Map<number, number>();
      const rectanglePictures = new Set<string>();
      const rectangleAnswers = new Set<number>();
      let questions = 0;
      for (const run of runsOf(23, tier))
        for (const item of run) {
          questions++;
          const [step] = item.steps;
          if (step?.kind !== 'choice') throw new Error('a counting question without choices');
          const right = step.options.find((option) => option.correct)?.label.params?.n;
          if (typeof right !== 'number') throw new Error('a counting question without an answer');
          answers.set(right, (answers.get(right) ?? 0) + 1);
          const scene = item.scene as { picture?: string; asked?: string } | undefined;
          if (scene?.asked === 'rectangle') {
            rectanglePictures.add(scene.picture ?? '');
            rectangleAnswers.add(right);
          }
        }
      const most = Math.max(...answers.values()) / questions;
      expect(most, `step ${tier}`).toBeLessThanOrEqual(tier === 1 ? 0.4 : 0.35);
      expect(rectanglePictures.size, `step ${tier}`).toBeGreaterThanOrEqual(3);
      expect(rectangleAnswers.size, `step ${tier}`).toBeGreaterThanOrEqual(3);
    }
  });
});
