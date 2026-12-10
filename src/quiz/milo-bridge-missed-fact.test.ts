// A missed bridge fact comes back: within the run the same question stays on screen for a
// retry (quiz-answer.ts: a wrong pick only climbs the hint ladder), and the miss drops its
// Leitner box so the fact is due next session. The bridge ends after six segments, so the
// fact returns in practice after the bridge, within the first nine questions. A missed fact
// never leaves the plan: it is due next session, and due facts fill the plan before new ones.
import { describe, expect, it } from 'vitest';
import type { FactKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { mulberry32 } from '../learning/seeded-rng';
import { createSessionRecorder } from '../learning/session-recorder';
import { BRIDGE_LEVEL_ID } from '../store/legacy-save-import';
import { createQuizPlanner } from './learning-quiz-adapter';

/** A minimal fact stat: `attempts` marks the fact introduced (Leitner). */
const stat = (attempts: number, box = 1, lastSeenSession = 1): FactStat => ({
  attempts,
  correct: attempts,
  totalMs: attempts * 1000,
  box,
  lastSeenSession,
  lastSeenAt: 1,
  streak: 1,
  fluent: false,
  errs: [],
  seen: [],
});

describe('a missed bridge fact', () => {
  it('a wrong answer drops the box and banks the wrong value', () => {
    const getStat = (key: FactKey): FactStat | undefined =>
      key === 'mul:2x3' ? stat(2, 2, 0) : key === 'mul:2x4' ? stat(2, 2, 0) : undefined;
    const recorder = createSessionRecorder({
      profileId: 'p',
      levelId: BRIDGE_LEVEL_ID,
      sessionNo: 1,
      getStat,
      now: () => 1000,
      newId: () => 'b1',
    });
    // Wrong once (8 for 2 x 3 = 6), then right: two attempts, one correct, box 2 -> 1.
    recorder.recordQuestion({
      factKey: 'mul:2x3',
      ms: 5000,
      correct: true,
      firstTry: false,
      usedHint: false,
      wrongAnswers: [8],
    });
    // The dialog closed after a wrong pick: one attempt, none correct, box 2 -> 1.
    recorder.recordQuestion({
      factKey: 'mul:2x4',
      ms: 3000,
      correct: false,
      firstTry: false,
      usedHint: false,
      wrongAnswers: [9],
    });
    const { delta, local } = recorder.finish(false);
    expect(delta.facts['mul:2x3']).toMatchObject({ a: 2, c: 1, box: 1 });
    expect(local['mul:2x3']?.errs).toEqual([8]);
    expect(delta.facts['mul:2x4']).toMatchObject({ a: 1, c: 0, box: 1 });
    expect(local['mul:2x4']?.errs).toEqual([9]);
  });

  it('comes back in practice after the bridge, within the first nine questions', () => {
    // The bridge run asked these six; mul:2x3 was missed (box 1, seen last session), the
    // other five were answered (box 2, seen last session). Four table-2 facts are still
    // unseen. The bridge is over after six segments, so the missed fact returns in
    // practice: it is due, and due facts fill the practice plan before new ones.
    const stats: Record<FactKey, FactStat | undefined> = {
      'mul:2x3': stat(2, 1, 1),
      'mul:2x2': stat(1, 2, 1),
      'mul:2x4': stat(1, 2, 1),
      'mul:2x5': stat(1, 2, 1),
      'mul:2x6': stat(1, 2, 1),
      'mul:2x7': stat(1, 2, 1),
    };
    for (let seed = 1; seed <= 100; seed++) {
      const planner = createQuizPlanner(mulberry32(seed));
      const keys: FactKey[] = [];
      let last = '';
      for (let i = 0; i < 9; i++) {
        const q = planner.next({ mode: 'practice', table: 2, stats, sessionNo: 2 }, last);
        keys.push(q.factKey);
        last = q.factKey;
      }
      expect(keys, `seed ${seed}`).toContain('mul:2x3');
    }
  });
});
