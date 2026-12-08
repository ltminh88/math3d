// Milo's bridge questions steer off the previous Milo run (one run = one
// time Milo asks at a bridge until the dialog closes). A bridge question
// asks the fact itself — pick the expression for it — so its fingerprint is
// the fact under its plain form; word problems have no table fact and are
// never recorded. The pick spends no rng when there is nothing fresh to
// steer toward, so a fully avoided pool draws exactly as before.
import type { FactKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { pick, type Rng } from '../learning/seeded-rng';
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
 * Picks the next planned fact for a Milo bridge question: a fact whose
 * question is in neither its seen forms nor `avoid` (the previous Milo run
 * plus this run), then one not in `avoid`. Undefined when the plan holds
 * no question outside `avoid` — or when there is no Milo run (`avoid`
 * undefined) and the caller should use the old pick.
 */
export function pickMiloFact(
  plan: readonly FactKey[],
  lastKey: string,
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
  avoid: readonly number[] | undefined,
): FactKey | undefined {
  if (avoid === undefined) return undefined;
  const fp = miloFactFingerprint;
  const cands = plan.filter((k) => k !== lastKey);
  const fresh = cands.filter(
    (k) => !(stats[k]?.seen ?? []).includes(fp(k)) && !avoid.includes(fp(k)),
  );
  const notLastRun = cands.filter((k) => !avoid.includes(fp(k)));
  return fresh[0] ?? notLastRun[0];
}

/**
 * Picks the next Milo bridge fact. With a Milo run (`avoid` defined): a
 * planned fact outside the avoid list first, then a pool fact outside it
 * (rng, a never-seen one before one seen before), then the old plan pick.
 * The picked plan fact leaves the plan; a pool fact is not in it, so the
 * plan is left alone. With no avoid — or a fully avoided pool — the pick
 * is exactly the old one, so no rng is spent then.
 */
export function pickMiloQuestion(
  plan: FactKey[],
  lastKey: string,
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
  avoid: readonly number[] | undefined,
  pool: readonly FactKey[],
  rng: Rng,
): FactKey {
  if (avoid !== undefined) {
    const milo = pickMiloFact(plan, lastKey, stats, avoid);
    if (milo !== undefined) {
      plan.splice(plan.indexOf(milo), 1);
      return milo;
    }
    const outside = pool.filter((k) => k !== lastKey && !avoid.includes(miloFactFingerprint(k)));
    const fresh = outside.filter((k) => !(stats[k]?.seen ?? []).includes(miloFactFingerprint(k)));
    if (outside.length > 0) return pick(rng, fresh.length > 0 ? fresh : outside);
  }
  const idx = plan.findIndex((k) => k !== lastKey);
  const [key] = plan.splice(idx === -1 ? 0 : idx, 1) as [FactKey];
  return key;
}
