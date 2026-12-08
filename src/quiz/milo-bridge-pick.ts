// Milo's bridge questions steer off the previous Milo run (one run = one
// time Milo asks at a bridge until the dialog closes). A bridge question
// asks the fact itself — pick the expression for it — so its fingerprint is
// the fact under its plain form; word problems have no table fact and are
// never recorded. The pick, in order: a planned fact outside the previous
// run and not shown yet this run (seen forms only order it), a pool fact
// the child has already met — freshest first, then the oldest by recency —
// and finally the oldest planned fact by recency. With no previous run the
// the old one, and the new pick spends no rng.

import type { FactKey } from '../learning/fact-key';
import { mergeAvoid } from '../learning/last-run-items';
import type { FactStat } from '../learning/learning-types';
import {
  type TableQuestionForm,
  tableFormFingerprint,
  tableQuestionFingerprint,
} from './table-question-forms';

/** Fingerprint of a Milo bridge question's fact, under its plain form. */
export function miloFactFingerprint(key: FactKey): number {
  return tableFormFingerprint(key, 'direct');
}

/** Fingerprint of a shown Milo bridge question, if it asks a table fact. */
export function miloBridgeFingerprint(q: {
  factKey: string;
  form?: TableQuestionForm;
}): number | undefined {
  return (
    tableQuestionFingerprint(q) ??
    (q.factKey.startsWith('mul:') ? miloFactFingerprint(q.factKey) : undefined)
  );
}

/**
 * Orders candidates by recency (`mergeAvoid`): the fact whose last
 * appearance is oldest comes first; a fact in none of the lists is the
 * freshest and sorts first, like `drawFresh`.
 */
function byMergeAvoidOrder(
  cands: readonly FactKey[],
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
  avoid: readonly number[],
  shown: readonly number[],
): FactKey[] {
  const fp = miloFactFingerprint;
  const seen = [...new Set(cands.flatMap((k) => stats[k]?.seen ?? []))];
  const order = mergeAvoid(seen, avoid, shown);
  const rank = (k: FactKey): number => {
    const i = order.indexOf(fp(k));
    return i === -1 ? -1 : i;
  };
  return [...cands].sort((a, b) => rank(a) - rank(b));
}

/**
 * Picks the next planned fact for a Milo bridge question: one outside the
 * previous run and not shown yet this run, ordered so one never seen comes
 * first; plan order is kept inside each group. Undefined when the plan
 * holds no such question — or when there is no Milo run (`avoid`
 * undefined) and the caller should use the old pick.
 */
export function pickMiloFact(
  plan: readonly FactKey[],
  lastKey: string,
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
  avoid: readonly number[] | undefined,
  shown: readonly number[],
): FactKey | undefined {
  if (avoid === undefined) return undefined;
  const fp = miloFactFingerprint;
  const cands = plan.filter((k) => k !== lastKey);
  const outside = cands.filter((k) => !avoid.includes(fp(k)) && !shown.includes(fp(k)));
  if (outside.length === 0) return undefined;
  const rank = (k: FactKey): number => ((stats[k]?.seen ?? []).includes(fp(k)) ? 1 : 0);
  return [...outside].sort((a, b) => rank(a) - rank(b))[0];
}

/**
 * The oldest planned fact by recency: seen forms, then the previous run,
 * then this run — the order `mergeAvoid` keeps. Used only when every
 * planned fact is in the previous run, so a question this run already
 * showed comes back only after one the previous run showed but this run
 * has not.
 */
function pickOldestMiloFact(
  plan: readonly FactKey[],
  lastKey: string,
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
  avoid: readonly number[],
  shown: readonly number[],
): FactKey | undefined {
  const cands = plan.filter((k) => k !== lastKey);
  if (cands.length === 0) return undefined;
  return byMergeAvoidOrder(cands, stats, avoid, shown)[0];
}

/**
 * Picks the next Milo bridge fact. With a Milo run (`avoid` defined): a
 * planned fact outside the previous run and not shown yet this run first,
 * then the oldest pool fact the child has already met (never one Leitner
 * has not introduced yet), then the oldest planned fact. The picked plan
 * fact leaves the plan; a pool fact is not in it, so the plan is left
 * alone. With no avoid — or an empty plan — the pick is exactly the old
 * one. The new pick spends no rng at all.
 */
export function pickMiloQuestion(
  plan: FactKey[],
  lastKey: string,
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
  avoid: readonly number[] | undefined,
  shown: readonly number[],
  pool: readonly FactKey[],
): FactKey {
  const fp = miloFactFingerprint;
  if (avoid !== undefined) {
    const planned = pickMiloFact(plan, lastKey, stats, avoid, shown);
    if (planned !== undefined) {
      plan.splice(plan.indexOf(planned), 1);
      return planned;
    }
    const outside = pool.filter(
      (k) =>
        k !== lastKey &&
        !avoid.includes(fp(k)) &&
        !shown.includes(fp(k)) &&
        (stats[k]?.attempts ?? 0) > 0,
    );
    if (outside.length > 0) {
      const oldestPool = byMergeAvoidOrder(outside, stats, avoid, shown)[0];
      if (oldestPool !== undefined) return oldestPool;
    }
    const oldest = pickOldestMiloFact(plan, lastKey, stats, avoid, shown);
    if (oldest !== undefined) {
      plan.splice(plan.indexOf(oldest), 1);
      return oldest;
    }
  }
  const idx = plan.findIndex((k) => k !== lastKey);
  const [key] = plan.splice(idx === -1 ? 0 : idx, 1) as [FactKey];
  return key;
}
