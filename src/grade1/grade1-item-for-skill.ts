// One question of a grade-1 skill.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { ADD_SUBTRACT_100_GENERATORS } from './add-subtract-100/add-subtract-100-generators';
import type { Grade1Generator, Grade1Item } from './grade1-item';
import { LENGTH_AND_TIME_GENERATORS } from './length-and-time/length-and-time-generators';
import { NUMBERS_TO_TEN_GENERATORS } from './numbers-to-ten/numbers-to-ten-generators';
import { SHAPES_AND_PLACE_GENERATORS } from './shapes-and-place/shapes-and-place-generators';
import { TO_ONE_HUNDRED_GENERATORS } from './to-one-hundred/to-one-hundred-generators';
import { TWO_SIGNS_AND_GREATEST_GENERATORS } from './two-signs-and-greatest/two-signs-and-greatest-generators';
import { WITHIN_TEN_GENERATORS } from './within-ten/within-ten-generators';

const GENERATORS: Readonly<Record<string, Grade1Generator>> = {
  ...NUMBERS_TO_TEN_GENERATORS,
  ...WITHIN_TEN_GENERATORS,
  ...SHAPES_AND_PLACE_GENERATORS,
  ...TO_ONE_HUNDRED_GENERATORS,
  ...ADD_SUBTRACT_100_GENERATORS,
  ...LENGTH_AND_TIME_GENERATORS,
  ...TWO_SIGNS_AND_GREATEST_GENERATORS,
};

export const isGrade1Skill = (id: string): boolean => Object.hasOwn(GENERATORS, id);

/** Pure and deterministic for a seeded `rng`; throws only for a skill that is not of grade 1. */
export function grade1ItemForSkill(id: string, rng: Rng, tier: SkillTier): Grade1Item {
  const generate = isGrade1Skill(id) ? GENERATORS[id] : undefined;
  if (!generate) throw new Error(`grade 1: no generator for skill "${id}"`);
  return generate(rng, tier);
}
