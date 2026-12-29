// Test builds only: seeds per-fact stats for e2e specs. Split out of the
// test debug hook so that file does not keep growing.
import type { FactKey } from '../../learning/fact-key';
import type { DeltaFact, FactLocalState } from '../../learning/learning-types';
import { newId } from '../../store/new-id';
import { connectedStore, flushProgress } from '../../ui/progress-sync';

/** Per key: the Leitner box to reach, and optionally the counters and the last first tries. */
export type SeedFactStats = Record<
  FactKey,
  { box: number; attempts?: number; correct?: number; recent?: number; recentCount?: number }
>;

export async function seedFactStats(stats: SeedFactStats): Promise<void> {
  const store = connectedStore();
  if (!store) throw new Error('store not connected');
  await flushProgress();
  const facts: Record<FactKey, DeltaFact> = {};
  const local: Record<FactKey, FactLocalState> = {};
  for (const [key, s] of Object.entries(stats)) {
    const a = s.attempts ?? 1;
    facts[key] = { a, c: s.correct ?? a, ms: 1000 * a, box: s.box, seenAt: Date.now() };
    if (s.recent !== undefined || s.recentCount !== undefined)
      local[key] = {
        streak: 0,
        fluent: false,
        errs: [],
        recent: s.recent,
        recentCount: s.recentCount,
      };
  }
  await store.commitSession(
    {
      batchId: newId(),
      profileId: store.getSnapshot().profile.id,
      clientTs: Date.now(),
      v: 1,
      facts,
      levels: {},
      xp: 0,
      coins: 0,
    },
    local,
  );
}
