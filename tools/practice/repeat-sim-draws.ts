// Item draws for the run simulators (split out of repeat-run-simulators.ts):
// the plain or fresh draw a sim uses for skill keys, and the signature of one
// planned key — a skill's drawn item, or a table fact's `key|form`.
import { type FactKey, isSkillKey, parseFactKey, parseKey } from '../../src/learning/fact-key';
import type { FactStat } from '../../src/learning/learning-types';
import { RECENT_ITEMS_KEPT, rememberSeen } from '../../src/learning/recent-items';
import type { Rng } from '../../src/learning/seeded-rng';
import { type SkillTier, skillTierOf } from '../../src/learning/skill-tiers';
import { drawFreshItem } from '../../src/practice/fresh-item-draw';
import { itemFingerprint } from '../../src/practice/item-fingerprint';
import { itemForSkill } from '../../src/practice/item-for-skill';
import {
  orientTableFact,
  pickTableForm,
  tableFormFingerprint,
} from '../../src/quiz/table-question-forms';
import type { ReasoningItem } from '../../src/reasoning/reasoning-types';
import { itemSignature } from './pool-counting';

/** Draws one item for a skill (Phase 3 passes the fresh draw here). */
export type DrawItem = (skillId: string, tier: SkillTier, rng: Rng) => ReasoningItem;
const defaultDraw: DrawItem = (skillId, tier, rng) => itemForSkill(skillId, rng, tier);

/**
 * Fresh-draw state for one simulation (anti-repeat Phase 3): `seen` per skill
 * (persisted across runs, capped at RECENT_ITEMS_KEPT, like the recorder)
 * plus the current run's shown fingerprints. Mirrors the runtime wiring:
 * practice-run.ts keeps one flat shown set per run and passes
 * `seen + shown` to drawFreshItem. Call `endRun` between runs.
 */
export interface FreshDrawState {
  draw: DrawItem;
  endRun(): void;
}

export function createFreshDraw(): FreshDrawState {
  const seenBySkill = new Map<string, number[]>();
  const shown: { skillId: string; fp: number }[] = [];
  return {
    draw: (skillId, tier, rng) => {
      const item = drawFreshItem(skillId, rng, tier, [
        ...(seenBySkill.get(skillId) ?? []),
        ...shown.map((s) => s.fp),
      ]);
      shown.push({ skillId, fp: itemFingerprint(item) });
      return item;
    },
    endRun: () => {
      for (const { skillId, fp } of shown) {
        const cur = seenBySkill.get(skillId) ?? [];
        seenBySkill.set(skillId, [...cur.filter((x) => x !== fp), fp].slice(-RECENT_ITEMS_KEPT));
      }
      shown.length = 0;
    },
  };
}

/** Picks the draw for a sim: fresh state when `opts.freshDraw` is set. */
export function drawFor(opts: { draw?: DrawItem; freshDraw?: boolean }): {
  draw: DrawItem;
  endRun(): void;
} {
  if (opts.freshDraw) return createFreshDraw();
  return { draw: opts.draw ?? defaultDraw, endRun: () => {} };
}

/** A skill key draws an item through the hook; a table fact shows in several
 * forms (R188), so its signature is `key|form` — and the form's fingerprint
 * goes into the fact's `seen`, exactly like the recorder does at runtime. */
export function signatureOfKey(
  key: FactKey,
  stats: Record<FactKey, FactStat>,
  rng: Rng,
  draw: DrawItem,
): string {
  if (isSkillKey(key)) {
    const parsed = parseKey(key);
    const id = parsed?.op === 'skill' ? parsed.id : '';
    return itemSignature(draw(id, skillTierOf(stats[key]), rng));
  }
  const parsed = parseFactKey(key);
  if (parsed?.op !== 'mul' && parsed?.op !== 'div') return key;
  const op = parsed.op;
  const count = op === 'mul' ? orientTableFact(key, 0, rng)[1] : 0;
  const st = stats[key];
  const form = pickTableForm(op, st?.box ?? 1, count, key, st?.seen, rng);
  if (st) stats[key] = rememberSeen(st, tableFormFingerprint(key, form));
  return `${key}|${form}`;
}
