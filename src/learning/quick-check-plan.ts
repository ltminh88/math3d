// Quick-check plan (boost, Phase 5B): the 12-probe adaptive walk (R179 + R181).
// Pure and deterministic: the order is fixed by the reviewer, the walk only
// depends on the answers given so far. Item drawing (numbers, rng) is the
// run's job, seeded per day.
//
// R181 decisions this plan encodes:
// - 4 length bugs: meas-len-convert-far/unit-factor (1 m = 10 cm), meas-len-
//   convert/unit-direction, meas-len-mixed/mixed-concat (3 m 5 cm -> 35 cm),
//   meas-len-compare/ignore-unit. The factor probe uses convert-FAR, not
//   convert: the example 1 m = 10 cm is a far pair (m<->cm) and the adjacent
//   convert generator can never produce a unit-factor value.
// - Order: blocks of 2 add/sub + 1 length (A A L x4), so the child never
//   faces 8 same-type items in a row.
// - Cap: 12 is the total number of items the child does, INCLUDING retries.
//   A probe that loses its slot is recorded as unchecked (no stats) and the
//   next check puts it first.
// - Add/sub probes run in catalogue order, which is importance order
//   (carry/borrow first, R181), so the dropped tail is the least important.
// - The other 4 length bugs (dm skipped, mm<->cm, drop big unit, unit by
//   object) are candidates for a later check, not this one.
//
// Adaptive rules (spec + R181):
// - A correct add/sub answer raises the ladder floor for later add/sub
//   probes to 3 (the spec's "T1 right -> next add item jumps to T3"); a
//   wrong answer drops it back to the probe's own base ladder. Zero-borrow
//   probes sit at ladder 4 already, so the jump leaves them alone.
//   "Right/wrong" here means the FIRST pick (outcome.firstTry): a bug pick
//   followed by the right answer still shows the bug, so it counts as wrong
//   for the walk (the step kit lets the child retry the step, and
//   outcome.correct stays true when they solve it afterwards).
// - A wrong add/sub answer is followed by ONE retry of the same bug at the
//   same ladder step as the failed item (a second wrong answer moves on).
//   The spec says "a second T1 item"; read as "the same basic level as the
//   first item of that bug" — a literal ladder-1 retry cannot carry a
//   zero-borrow bug, whose pairs only exist at ladder 4.
// - A wrong length answer has no retry (the spec's adaptive rule is
//   add/sub-only); the walk moves on.
import type { Ladder } from '../arithmetic/add-sub-pair-pickers';
import type { Misconception } from '../reasoning/reasoning-types';
import type { SkillTier } from './skill-tiers';

export type QuickCheckFamily = 'add' | 'length';

export interface QuickCheckProbe {
  readonly id: string;
  readonly skill: string;
  readonly bug: Misconception;
  readonly family: QuickCheckFamily;
  /** Add/sub: the ladder step the pair is drawn from. Length: unused. */
  readonly ladder: Ladder;
}

export const QUICK_CHECK_MAX_ITEMS = 12;

/** Days between quick-check offers (R179/D3): re-offered 14 days after the last one. */
export const QUICK_CHECK_REOFFER_DAYS = 14;

/** True when the check is due: never done, or the last one was 14+ days ago. */
export function quickCheckDue(quickCheckAt: number | undefined, now: number): boolean {
  if (quickCheckAt === undefined) return true;
  return now - quickCheckAt >= QUICK_CHECK_REOFFER_DAYS * 24 * 60 * 60 * 1000;
}

const addProbe = (bug: Misconception, ladder: Ladder): QuickCheckProbe => ({
  id: `add-sub-bug-choice:${bug}`,
  skill: 'add-sub-bug-choice',
  bug,
  family: 'add',
  ladder,
});

/** The 8 add/sub probes, catalogue order = importance order (R181).
 * carry-not-added and borrow-no-decrement sit at ladder 3, not 1: at
 * ladder 1 their values collide with forgot-carry / smaller-from-larger
 * (bugsFor keeps the first bug on a collision), so they only diverge with
 * two regroups. */
export const ADD_SUB_PROBES: readonly QuickCheckProbe[] = [
  addProbe('forgot-carry', 1),
  addProbe('carry-not-added', 3),
  addProbe('smaller-from-larger', 1),
  addProbe('borrow-no-decrement', 3),
  addProbe('zero-borrow-skip', 4),
  addProbe('zero-minus-n-zero', 4),
  addProbe('misaligned-columns', 1),
  addProbe('second-regroup-dropped', 3),
];

const lengthProbe = (skill: string, bug: Misconception): QuickCheckProbe => ({
  id: `${skill}:${bug}`,
  skill,
  bug,
  family: 'length',
  ladder: 1,
});

/** The 4 length probes, R181 order (factor, direction, mixed, compare). */
export const LENGTH_PROBES: readonly QuickCheckProbe[] = [
  lengthProbe('meas-len-convert-far', 'unit-factor'),
  lengthProbe('meas-len-convert', 'unit-direction'),
  lengthProbe('meas-len-mixed', 'mixed-concat'),
  lengthProbe('meas-len-compare', 'ignore-unit'),
];

/** The full standard order: A A L x4 (R181). */
export function standardQuickCheckOrder(): readonly QuickCheckProbe[] {
  const order: QuickCheckProbe[] = [];
  for (let block = 0; block < 4; block++) {
    order.push(ADD_SUB_PROBES[block * 2] as QuickCheckProbe);
    order.push(ADD_SUB_PROBES[block * 2 + 1] as QuickCheckProbe);
    order.push(LENGTH_PROBES[block] as QuickCheckProbe);
  }
  return order;
}

/**
 * The order for one check: probes unchecked last time first (in standard
 * relative order), then the rest in A A L blocks. Unknown ids are ignored.
 */
export function quickCheckOrder(prioritizedIds: readonly string[]): readonly QuickCheckProbe[] {
  const standard = standardQuickCheckOrder();
  const prioritized = new Set(prioritizedIds);
  const first = standard.filter((p) => prioritized.has(p.id));
  const rest = standard.filter((p) => !prioritized.has(p.id));
  const addRest = rest.filter((p) => p.family === 'add');
  const lengthRest = rest.filter((p) => p.family === 'length');
  const ordered: QuickCheckProbe[] = [...first];
  for (let i = 0; i < Math.max(addRest.length, lengthRest.length); i++) {
    if (addRest[i * 2] !== undefined) ordered.push(addRest[i * 2] as QuickCheckProbe);
    if (addRest[i * 2 + 1] !== undefined) ordered.push(addRest[i * 2 + 1] as QuickCheckProbe);
    if (lengthRest[i] !== undefined) ordered.push(lengthRest[i] as QuickCheckProbe);
  }
  return ordered;
}

/** SkillTier for an add/sub probe drawn at this ladder step. */
export const tierForLadder = (ladder: Ladder): SkillTier => (ladder <= 0 ? 1 : ladder <= 2 ? 2 : 3);

export interface QuickCheckItem {
  readonly probe: QuickCheckProbe;
  readonly tier: SkillTier;
  /** Add/sub: the ladder step the pair is drawn from. Length: undefined. */
  readonly ladder?: Ladder;
  readonly retry: boolean;
}

export interface QuickCheckWalk {
  /**
   * The next item to show, given whether the item returned by the previous
   * call was answered right on the FIRST try (null before the first item).
   * Null when the 12 items are done.
   */
  next(lastFirstTry: boolean | null): QuickCheckItem | null;
  /** Items shown so far (returned by next). */
  readonly shown: number;
  /** Probes never shown once the walk is over (empty while it runs). */
  unchecked(): readonly QuickCheckProbe[];
}

export function createQuickCheckWalk(order: readonly QuickCheckProbe[]): QuickCheckWalk {
  let pos = 0;
  let shown = 0;
  let boosted = false;
  let pendingRetry: { probe: QuickCheckProbe; ladder: Ladder } | null = null;
  let retried = new Set<string>();
  let last: QuickCheckItem | null = null;

  const unchecked = (): readonly QuickCheckProbe[] => {
    const rest = order.slice(pos);
    return pendingRetry ? [pendingRetry.probe, ...rest] : rest;
  };

  return {
    get shown() {
      return shown;
    },
    unchecked,
    next(lastFirstTry: boolean | null): QuickCheckItem | null {
      if (last !== null && lastFirstTry !== null) {
        if (last.probe.family === 'add') {
          if (lastFirstTry) {
            boosted = true;
          } else {
            boosted = false;
            if (!last.retry && !retried.has(last.probe.id) && last.ladder !== undefined) {
              pendingRetry = { probe: last.probe, ladder: last.ladder };
              retried = new Set(retried).add(last.probe.id);
            }
          }
        }
      }
      if (shown >= QUICK_CHECK_MAX_ITEMS) return null;
      let item: QuickCheckItem;
      if (pendingRetry !== null) {
        const { probe, ladder } = pendingRetry;
        pendingRetry = null;
        item = { probe, tier: tierForLadder(ladder), ladder, retry: true };
      } else if (pos < order.length) {
        const probe = order[pos] as QuickCheckProbe;
        pos += 1;
        if (probe.family === 'add') {
          const ladder = boosted ? (Math.max(probe.ladder, 3) as Ladder) : probe.ladder;
          item = { probe, tier: tierForLadder(ladder), ladder, retry: false };
        } else {
          item = { probe, tier: 2, retry: false };
        }
      } else {
        return null;
      }
      shown += 1;
      last = item;
      return item;
    },
  };
}
