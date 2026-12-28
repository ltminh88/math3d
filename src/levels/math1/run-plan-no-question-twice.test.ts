// The same question twice is the same however it is answered: a child who chose the
// number last run and types it this run has still met the very question again. The
// wording test beside this one only sees questions that declare their numbers, and
// only inside one run, so it stayed green while a tier change brought a question back.
import { describe, expect, it } from 'vitest';
import { GRADE1_STAGES } from '../../grade1/grade1-stages';
import { skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import type { ReasoningItem } from '../../reasoning/reasoning-types';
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

function runOf(stage: number, seed: number, box: number, previous: readonly number[] = []) {
  const skills = GRADE1_STAGES.find((row) => row.stage === stage)?.skills ?? [];
  const stats = Object.fromEntries(skills.map((skill) => [skillKey(skill), atBox(box)]));
  const learning = {
    stats: () => stats,
    sessionNo: 1,
    rng: mulberry32(seed),
    planSession: () => [],
    record: () => {},
    lastRun: { previous, record: () => {} },
  };
  return planGrade1Run(learning, 8, stage).map(({ item }) => item);
}

/** What a child recognises as the same question, whichever way the answer is given. */
function questionOf(item: ReasoningItem): string {
  const answer = item.steps
    .map((step) => {
      if (step.kind === 'number') return `=${step.answer}`;
      if (step.kind === 'choice') {
        const label = step.options.find((option) => option.correct)?.label;
        // Choosing the number and typing it are the same answer to the same question.
        return label?.key === 'n' ? `=${label.params?.n}` : JSON.stringify(label);
      }
      return JSON.stringify(step);
    })
    .join(';');
  const scene = (item as { scene?: Record<string, unknown> }).scene;
  const drawn = scene ? { ...scene, seed: undefined } : undefined;
  return [
    item.skillId,
    item.story.key,
    JSON.stringify(item.story.params ?? {}),
    JSON.stringify(drawn ?? null),
    answer,
  ].join('|');
}

describe('a run of grade-1 maths', () => {
  it('never asks the same question twice in one run, at any tier', () => {
    for (const { stage } of GRADE1_STAGES)
      for (const box of [1, 3, 5])
        for (let seed = 1; seed <= 120; seed++) {
          const questions = runOf(stage, seed, box).map(questionOf);
          expect(new Set(questions).size, `stage ${stage} box ${box} seed ${seed}`).toBe(
            questions.length,
          );
        }
  });

  it('never brings back a question of the run before when the tier moves up', () => {
    for (const stage of [7, 9])
      for (let seed = 1; seed <= 400; seed++) {
        const before = runOf(stage, seed, 1);
        const previous = before.map((item) => itemFingerprint(item));
        const asked = new Set(before.map(questionOf));
        for (const item of runOf(stage, seed + 100_000, 3, previous))
          expect(asked.has(questionOf(item)), `stage ${stage} seed ${seed}`).toBe(false);
      }
  });
});
