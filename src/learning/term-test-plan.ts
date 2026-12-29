// The pure planner behind the term practice test: ten fixed slots, one skill
// drawn per slot at the slot's own tier, never the same skill twice in one
// test. Score and review areas are pure too, so the run only has to draw
// questions and collect one outcome per slot, in slot order.
import type { FactKey } from './fact-key';
import { pick, type Rng } from './seeded-rng';
import type { SkillTier } from './skill-tiers';

/** One term-test slot: an area, its fixed tier and the skills it may draw. */
export interface TermTestSlot {
  readonly area: string;
  readonly tier: SkillTier;
  readonly pool: readonly string[];
}

/** One answered slot, in slot order: the skill drawn and whether it was
 * right on the first try (the only way it scores). */
export interface TermTestOutcome {
  readonly skillId: string;
  readonly firstTry: boolean;
}

/** A missed area to review, carrying the skill really missed so the caller
 * can open that skill's own lesson or stage, never a slot representative. */
export interface TermTestReviewArea {
  readonly area: string;
  readonly skillId: string;
}

/**
 * Draws one skill per slot, in slot order, dropping skills already drawn so
 * a test never repeats a skill even where pools overlap. Returns the skill
 * keys for the practice run and the slot tiers beside them. Throws when a
 * slot's pool is exhausted by earlier draws: the shipped tables never are,
 * so a throw means a table edit broke the overlap budget.
 */
export function planTermTest(
  slots: readonly TermTestSlot[],
  rng: Rng,
): { keys: FactKey[]; tiers: SkillTier[] } {
  const drawn = new Set<string>();
  const keys: FactKey[] = [];
  const tiers: SkillTier[] = [];
  for (const slot of slots) {
    const left = slot.pool.filter((id) => !drawn.has(id));
    if (left.length === 0)
      throw new Error(`planTermTest: slot "${slot.area}" has no skill left to draw`);
    const skillId = pick(rng, left);
    drawn.add(skillId);
    // Not skillKey(): a slot table may name a skill whose catalog entry lands
    // with a later block; the key shape is the same either way.
    keys.push(`sk:${skillId}`);
    tiers.push(slot.tier);
  }
  return { keys, tiers };
}

/** The test score: one point per question right on the first try. */
export function scoreOf(outcomes: readonly TermTestOutcome[]): number {
  return outcomes.filter((outcome) => outcome.firstTry).length;
}

/**
 * The first missed areas in slot order, at most `max`, each with the skill
 * really missed in that slot. `outcomes` is in slot order, one per slot.
 */
export function reviewAreas(
  slots: readonly TermTestSlot[],
  outcomes: readonly TermTestOutcome[],
  max = 3,
): TermTestReviewArea[] {
  const areas: TermTestReviewArea[] = [];
  slots.forEach((slot, i) => {
    const outcome = outcomes[i];
    if (outcome && !outcome.firstTry && areas.length < max)
      areas.push({ area: slot.area, skillId: outcome.skillId });
  });
  return areas;
}
