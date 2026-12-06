// Re-entry seed for a run's plan. The plan seeds (English: the session number,
// a lesson: its attempts total) only move once a run commits, and a run that
// is left before its first answer commits nothing, so the next start dealt the
// very same plan again. The first start of a scope keeps the base seed (parity
// builds and pinned e2e chains stay as they are); each further start of the
// same scope mixes its start count in. Kept in memory: a reload starts over.

export interface RunStartSeeds {
  /** The seed for one start of `scope`, given the seed the plan used so far. */
  seedFor(scope: string, base: number): number;
}

export function createRunStartSeeds(): RunStartSeeds {
  const starts = new Map<string, number>();
  return {
    seedFor(scope, base) {
      const n = starts.get(scope) ?? 0;
      starts.set(scope, n + 1);
      return n === 0 ? base : mixStartCount(base, n);
    },
  };
}

function mixStartCount(base: number, n: number): number {
  let h = Math.imul(base ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(n, 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  return h >>> 0;
}

/** The app's start counter (one per page load). */
export const runStartSeeds: RunStartSeeds = createRunStartSeeds();
