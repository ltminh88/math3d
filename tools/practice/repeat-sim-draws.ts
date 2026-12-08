// Item draws for the run simulators (split out of repeat-run-simulators.ts):
// the plain or fresh draw a sim uses for skill keys, and the signature of one
// planned key — a skill's drawn item, or a table fact's `key|form`.
import { type FactKey, isSkillKey, parseFactKey, parseKey } from '../../src/learning/fact-key';
import { createLastRunItems, NO_LAST_RUN } from '../../src/learning/last-run-items';
import type { FactStat } from '../../src/learning/learning-types';
import { RECENT_ITEMS_KEPT, rememberSeen } from '../../src/learning/recent-items';
import type { Rng } from '../../src/learning/seeded-rng';
import { type SkillTier, skillTierOf } from '../../src/learning/skill-tiers';
import { itemFingerprint } from '../../src/practice/item-fingerprint';
import { itemForSkill } from '../../src/practice/item-for-skill';
import { drawRunItem } from '../../src/practice/run-item-draw';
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
 * (persisted across runs, capped at RECENT_ITEMS_KEPT, like the recorder),
 * the current run's shown fingerprints and (no-repeat phase 02) the previous
 * run's, kept by the game's own last-run store — one sim is one scope.
 * Mirrors the runtime wiring: practice-run.ts keeps one flat shown set per
 * run, draws a skill with `drawRunItem(seen, previous, shown)` and a table
 * form around `previous + shown`. Call `endRun` between runs.
 */
export interface FreshDrawState {
  draw: DrawItem;
  /** The previous run's fingerprints plus this run's: a table form's `avoid`. */
  avoid(): readonly number[];
  /** Marks a shown table form (`draw` marks its skill items itself). */
  show(fp: number): void;
  endRun(): void;
}

export interface FreshDrawOpts {
  /** Items each skill's `seen` keeps across runs (default RECENT_ITEMS_KEPT);
   * 0 models a list that draws elsewhere already pushed this scope's items out of. */
  seenKept?: number;
  /** Draw around the previous run (default on; map levels stay off until phase 02b). */
  lastRun?: boolean;
}

export function createFreshDraw({
  seenKept = RECENT_ITEMS_KEPT,
  lastRun = true,
}: FreshDrawOpts = {}): FreshDrawState {
  const seenBySkill = new Map<string, number[]>();
  const lastRuns = lastRun ? createLastRunItems(null) : null;
  let run = lastRuns?.begin('sim') ?? NO_LAST_RUN;
  const shown: { skillId?: string; fp: number }[] = [];
  const shownFps = (): number[] => shown.map((s) => s.fp);
  const show = (fp: number, skillId?: string): void => {
    shown.push({ skillId, fp });
    run.record(fp);
  };
  return {
    draw: (skillId, tier, rng) => {
      const seen = seenBySkill.get(skillId) ?? [];
      const item = drawRunItem(skillId, rng, tier, seen, run.previous, shownFps());
      show(itemFingerprint(item), skillId);
      return item;
    },
    avoid: () => [...run.previous, ...shownFps()],
    show: (fp) => show(fp),
    endRun: () => {
      for (const { skillId, fp } of shown) {
        if (skillId === undefined) continue;
        const kept = [...(seenBySkill.get(skillId) ?? []).filter((x) => x !== fp), fp];
        seenBySkill.set(skillId, kept.slice(Math.max(0, kept.length - seenKept)));
      }
      shown.length = 0;
      run = lastRuns?.begin('sim') ?? NO_LAST_RUN;
    },
  };
}

/** Picks the draw for a sim: fresh state when `opts.freshDraw` is set, over `defaults`. */
export function drawFor(
  opts: { draw?: DrawItem; freshDraw?: boolean | FreshDrawOpts },
  defaults: FreshDrawOpts = {},
): FreshDrawState {
  if (opts.freshDraw)
    return createFreshDraw({ ...defaults, ...(opts.freshDraw === true ? {} : opts.freshDraw) });
  return { draw: opts.draw ?? defaultDraw, avoid: () => [], show: () => {}, endRun: () => {} };
}

/** A skill key draws an item through the sim's draw; a table fact shows in several
 * forms (R188), so its signature is `key|form` — and the form's fingerprint
 * goes into the fact's `seen` and the run's shown set, like the runtime. */
export function signatureOfKey(
  key: FactKey,
  stats: Record<FactKey, FactStat>,
  rng: Rng,
  sim: FreshDrawState,
): string {
  if (isSkillKey(key)) {
    const parsed = parseKey(key);
    const id = parsed?.op === 'skill' ? parsed.id : '';
    return itemSignature(sim.draw(id, skillTierOf(stats[key]), rng));
  }
  const parsed = parseFactKey(key);
  if (parsed?.op !== 'mul' && parsed?.op !== 'div') return key;
  const op = parsed.op;
  const count = op === 'mul' ? orientTableFact(key, 0, rng)[1] : 0;
  const st = stats[key];
  const form = pickTableForm(op, st?.box ?? 1, count, key, st?.seen, rng, sim.avoid());
  const fp = tableFormFingerprint(key, form);
  sim.show(fp);
  if (st) stats[key] = rememberSeen(st, fp);
  return `${key}|${form}`;
}
