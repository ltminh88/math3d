// No run asks the same wording with the same numbers twice: every stage whose questions
// declare their numbers keeps wording and numbers apart inside one run.
import { describe, expect, it } from 'vitest';
import { GRADE1_STAGES } from '../../grade1/grade1-stages';
import { renderGrade1Prompt } from '../../grade1/grade1-words';
import { mulberry32 } from '../../learning/seeded-rng';
import { planGrade1Run } from './math1-run-plan';

const learning = (seed: number) => ({
  stats: () => ({}),
  sessionNo: 1,
  rng: mulberry32(seed),
  planSession: () => [],
  record: () => {},
  lastRun: { previous: [], record: () => {} },
});

describe('a run of grade-1 maths', () => {
  it('never repeats identical wording with identical numbers', () => {
    for (const { stage } of GRADE1_STAGES)
      for (let seed = 1; seed <= 40; seed++) {
        const seen = new Set<string>();
        for (const { item } of planGrade1Run(learning(seed), 8, stage)) {
          const numbers = (item as { numbers?: string }).numbers;
          if (!numbers) continue;
          const wording = renderGrade1Prompt(
            (item as unknown as { story: Parameters<typeof renderGrade1Prompt>[0] }).story,
          );
          const key = `${wording}|${numbers}`;
          expect(seen.has(key), `stage ${stage} seed ${seed}: ${key}`).toBe(false);
          seen.add(key);
        }
      }
  });
});
