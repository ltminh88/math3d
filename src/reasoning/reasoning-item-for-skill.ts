// One entry point for levels and the bridge quiz: a reasoning skill id + rng + tier -> item.
// Geometry and measurement skills get their generators in phase 02 (src/geometry, src/measurement).
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { exprChooseSign } from './expr-choose-sign-generators';
import { exprBracketsWithForms, exprOrderWithForms } from './expr-compare-convenient-generators';
import { exprFromStory } from './expr-from-story-generators';
import { chooseAllCorrect, tfExplain } from './logic-statement-generators';
import { patternAdd, patternSkipCount, patternSub } from './pattern-generators';
import type { ReasoningGenerator, ReasoningItem } from './reasoning-types';
import { divRemCeil, divRemFloor } from './remainder-generators';
import { timesMoreVsTimes } from './times-more-vs-times-generators';
import { unknownAddSub, unknownMulDiv } from './unknown-and-pattern-generators';
import { unknownAddSubWp, unknownMulDivWp } from './unknown-word-problem-generators';
import { wpDifferenceCompare, wpTimesCompare } from './word-problem-compare-generators';
import {
  wpDivideThenAdd,
  wpDivideThenSub,
  wpMoreLessThenTotal,
  wpTimesThenAdd,
  wpTimesThenSub,
} from './word-problem-generators';
import { wpUnitThenTimes } from './wp-unit-then-times-generator';

const GENERATORS: Readonly<Record<string, ReasoningGenerator>> = {
  'wp-times-then-add': wpTimesThenAdd,
  'wp-divide-then-add': wpDivideThenAdd,
  'wp-times-then-sub': wpTimesThenSub,
  'wp-divide-then-sub': wpDivideThenSub,
  'wp-more-less-then-total': wpMoreLessThenTotal,
  'wp-unit-then-times': wpUnitThenTimes,
  'wp-times-compare': wpTimesCompare,
  'div-rem-floor': divRemFloor,
  'div-rem-ceil': divRemCeil,
  'unknown-add-sub': unknownAddSub,
  'unknown-mul-div': unknownMulDiv,
  'unknown-add-sub-wp': unknownAddSubWp,
  'unknown-mul-div-wp': unknownMulDivWp,
  'pattern-add': patternAdd,
  'pattern-sub': patternSub,
  'pattern-skip-count': patternSkipCount,
  'expr-order': exprOrderWithForms,
  'expr-brackets': exprBracketsWithForms,
  'expr-from-story': exprFromStory,
  'choose-all-correct': chooseAllCorrect,
  'tf-explain': tfExplain,
  'wp-difference-compare': wpDifferenceCompare,
  'times-more-vs-times': timesMoreVsTimes,
  'expr-choose-sign': exprChooseSign,
};

/** The reasoning skills (catalog order) that have a generator. */
export const REASONING_SKILLS: readonly string[] = Object.keys(GENERATORS);

export const isReasoningSkill = (id: string): boolean => id in GENERATORS;

/** Pure and deterministic for a seeded `rng`; throws for skills without a reasoning generator. */
export function reasoningItemForSkill(id: string, rng: Rng, tier: SkillTier): ReasoningItem {
  const generate = GENERATORS[id];
  if (!generate) throw new Error(`reasoning: no generator for skill "${id}"`);
  return generate(rng, tier);
}
