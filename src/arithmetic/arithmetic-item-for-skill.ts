// One entry point for the arithmetic family (phase 09): an arithmetic-family skill id + rng
// + tier -> item. The dispatcher already consults it.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ItemDrawOptions } from '../practice/item-for-skill';
import type { PracticeItem } from '../practice/practice-scene';
import { ADD_SUB_BUG_ORDER } from './add-sub-bug-catalogue';
import { ADD_SUB_COLUMN_GENERATORS } from './add-sub-column-generator';
import { bugChoiceForced } from './add-sub-forced-choice';
import { ADD_SUB_GENERATORS } from './add-sub-generators';
import { ladderOfSkillTier } from './add-sub-pair-pickers';
import { ADD_SUB_SECOND_SHAPE_GENERATORS } from './add-sub-second-shapes';
import { WORD_PROBLEM_GENERATORS } from './add-sub-word-problems';
import { RANGE_1000 } from './arithmetic-ranges';
import { ARITHMETIC_ENTRIES } from './arithmetic-skill-entries';
import { DIV_GENERATORS } from './div-generators';
import { MUL_DIV_CHECK_GENERATORS } from './mul-div-check-generators';
import { MUL_DIV_FIND_ERROR_GENERATORS } from './mul-div-find-error';
import { LARGE_DIV_GENERATORS, LARGE_MUL_GENERATORS } from './mul-div-large-generators';
import { LARGE_WP_GENERATORS } from './mul-div-large-word-problems';
import { MUL_DIV_MISSING_DIGIT_GENERATORS } from './mul-div-missing-digit-generators';
import { MUL_DIV_WP_GENERATORS } from './mul-div-word-problems';
import { MUL_GENERATORS } from './mul-generators';
import { TABLE_EXTRA_GENERATORS } from './table-extra-generators';

export type ArithmeticGenerator = (rng: Rng, tier: SkillTier) => PracticeItem;

const GENERATORS: Readonly<Record<string, ArithmeticGenerator>> = {
  ...ADD_SUB_GENERATORS,
  ...ADD_SUB_COLUMN_GENERATORS,
  ...WORD_PROBLEM_GENERATORS,
  ...MUL_GENERATORS,
  ...DIV_GENERATORS,
  ...LARGE_MUL_GENERATORS,
  ...LARGE_DIV_GENERATORS,
  ...LARGE_WP_GENERATORS,
  ...MUL_DIV_WP_GENERATORS,
  ...MUL_DIV_FIND_ERROR_GENERATORS,
  ...TABLE_EXTRA_GENERATORS,
  ...ADD_SUB_SECOND_SHAPE_GENERATORS,
  ...MUL_DIV_MISSING_DIGIT_GENERATORS,
  ...MUL_DIV_CHECK_GENERATORS,
};

/** The arithmetic skills, in catalog order (the entries list is the order). */
export const ARITHMETIC_SKILLS: readonly string[] = ARITHMETIC_ENTRIES.map((e) => e.id);

export const isArithmeticSkill = (id: string): boolean => id in GENERATORS;

/** Pure and deterministic for a seeded `rng`; throws for skills without an arithmetic generator. */
export function arithmeticItemForSkill(
  id: string,
  rng: Rng,
  tier: SkillTier,
  options?: ItemDrawOptions,
): PracticeItem {
  // Phase 5B: a forced bug draws the pair from the given ladder step until
  // the bug applies (a catalogue bug at a foreign ladder falls back to the
  // normal generator, so the check never breaks on a bad probe).
  const forcedBug = options?.forcedBugs?.[0];
  if (id === 'add-sub-bug-choice' && forcedBug !== undefined) {
    if ((ADD_SUB_BUG_ORDER as readonly string[]).includes(forcedBug)) {
      return bugChoiceForced(
        id,
        RANGE_1000,
        forcedBug as (typeof ADD_SUB_BUG_ORDER)[number],
        options?.ladder ?? ladderOfSkillTier(rng, tier),
      )(rng, tier);
    }
  }
  const generate = GENERATORS[id];
  if (!generate) throw new Error(`arithmetic: no generator for skill "${id}"`);
  return generate(rng, tier);
}
