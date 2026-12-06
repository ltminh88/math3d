// Re-entering an English stage after leaving before the first Next: nothing is
// recorded, so the session number does not move. The run must still plan a new
// order — the start counter's seed reaches the planner through `runSeed`.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ENGLISH_BOOKS } from '../../english/english-books';
import { createRunStartSeeds } from '../../learning/run-start-seed';
import { mulberry32 } from '../../learning/seeded-rng';
import type { QuestionOutcome } from '../../learning/session-recorder';
import { FakeElement, stubDom } from '../../levels/shared/level-controller-test-harness';
import type { LevelLearning } from '../../levels/shared/level-types';
import { getEnglishRunLive, startEnglishRun } from './english-run';

const SESSION_NO = 7;

/** Starts the stage, reads the first round's skill/kind, then leaves before answering. */
async function firstRoundThenLeave(
  bookId: 'cec' | 'look',
  stage: number,
  runSeed: number | undefined,
): Promise<{ round: string; recorded: number }> {
  const recorded: QuestionOutcome[] = [];
  const learning = {
    stats: () => ({}),
    sessionNo: SESSION_NO,
    ...(runSeed === undefined ? {} : { runSeed }),
    planSession: () => [],
    record: (o: QuestionOutcome) => recorded.push(o),
    rng: mulberry32(1),
  } as unknown as LevelLearning;
  const ui = new FakeElement();
  const leave = new AbortController();
  const run = startEnglishRun({
    book: ENGLISH_BOOKS[bookId],
    stage,
    ui: ui as unknown as HTMLElement,
    learning,
    signal: leave.signal,
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  const live = getEnglishRunLive();
  const round = `${live.skillId}/${live.item?.kind}`;
  leave.abort();
  await run;
  return { round, recorded: recorded.length };
}

describe('English run re-entry without a recorded round', () => {
  beforeEach(() => stubDom());
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['cec', 1],
    ['cec', 3],
    ['look', 1],
  ] as const)(
    '%s stage %i: 8 starts at one session number do not all open on the same round',
    async (bookId, stage) => {
      const seeds = createRunStartSeeds(null);
      const scope = `p1:${bookId}:${stage}:${SESSION_NO}`;
      const rounds: string[] = [];
      for (let i = 0; i < 8; i++) {
        const played = await firstRoundThenLeave(bookId, stage, seeds.seedFor(scope, SESSION_NO));
        expect(played.recorded).toBe(0);
        rounds.push(played.round);
      }
      expect(new Set(rounds).size).toBeGreaterThan(1);
    },
  );

  it('without a runSeed the plan still seeds from the session number', async () => {
    const withoutSeed = await firstRoundThenLeave('cec', 3, undefined);
    const withSessionNo = await firstRoundThenLeave('cec', 3, SESSION_NO);
    expect(withoutSeed.round).toBe(withSessionNo.round);
  });
});
