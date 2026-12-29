// Test builds only: `window.__levelSweep` lets the level-states sweep spec put a chosen
// skill item (skillId, seed, tier) into the open level's own question panel, through the
// level's own round controller, so every question form can be measured in every state
// (asking each step, hints 1-3, wrong with a hint open, done) without playing a whole run
// to reach it. Each skill level registers its presenter from its scene behind
// `import.meta.env.MODE === 'test'`; production bundles never contain it.
import type { FactStat } from '../../learning/learning-types';
import { mulberry32, type Rng } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { ReasoningItem } from '../../reasoning/reasoning-types';

/** What one playable step expects, in the terms the sweep taps: a number, a button index, ids. */
export type SweepStep =
  | { kind: 'number'; answer: number }
  | { kind: 'choice'; index: number; count: number }
  | { kind: 'multi'; ids: string[]; all: string[] }
  | { kind: 'verdict'; answer: boolean }
  | { kind: 'set-clock'; h: number; m: number; snapMinutes: number }
  | { kind: 'build-syllable'; initial: string; rhyme: string; tone: string }
  | { kind: 'order'; answer: number[] }
  | { kind: 'match'; pairs: number[] };

export interface LevelSweepHook {
  /** The level id whose panel is open (`garden`, `cave`, ...). */
  readonly level: string;
  /** Every skill the level can ask, in pool order. */
  readonly skills: readonly string[];
  /**
   * Shows one item of `skillId` at `tier`, drawn with `seed`, as the live round and
   * returns what each playable step expects. The round replaces round 0 of the run;
   * answering it records like any round, so the sweep never presses "next" into a
   * celebration — it presents the next item instead.
   */
  present(skillId: string, seed: number, tier: SkillTier): SweepStep[];
}

declare global {
  interface Window {
    __levelSweep?: LevelSweepHook;
  }
}

/** The seeded rng a presenter draws its item with. */
export const sweepRng = (seed: number): Rng => mulberry32(seed);

/** Fake stats whose box puts `skillId` at `tier` (box 1/3/5 -> tier 1/2/3). */
export function sweepStats(skillId: string, tier: SkillTier): Record<string, FactStat> {
  return {
    [`sk:${skillId}`]: {
      box: tier === 3 ? 5 : tier === 2 ? 3 : 1,
      attempts: 1,
      correct: 1,
      totalMs: 1000,
      lastSeenSession: 0,
      lastSeenAt: 0,
      streak: 0,
      fluent: false,
      errs: [],
      seen: [],
    },
  };
}

/** The sweep's view of an item's playable steps. */
export function sweepSteps(item: ReasoningItem): SweepStep[] {
  return playableSteps(item).map((step): SweepStep => {
    if (step.kind === 'number') return { kind: 'number', answer: step.answer };
    if (step.kind === 'verdict') return { kind: 'verdict', answer: step.answer };
    if (step.kind === 'set-clock')
      return { kind: 'set-clock', h: step.h, m: step.m, snapMinutes: step.snapMinutes };
    if (step.kind === 'build-syllable')
      return { kind: 'build-syllable', initial: step.initial, rhyme: step.rhyme, tone: step.tone };
    if (step.kind === 'order') return { kind: 'order', answer: [...step.answer] };
    if (step.kind === 'match') return { kind: 'match', pairs: [...step.pairs] };
    if (step.kind === 'multi')
      return {
        kind: 'multi',
        ids: step.options.filter((o) => o.correct).map((o) => o.id),
        all: step.options.map((o) => o.id),
      };
    return {
      kind: 'choice',
      index: step.options.findIndex((o) => o.correct),
      count: step.options.length,
    };
  });
}

export function installLevelSweepHook(hook: LevelSweepHook): () => void {
  window.__levelSweep = hook;
  return () => {
    if (window.__levelSweep === hook) delete window.__levelSweep;
  };
}
