// trace-letter generator (expansion Phase 3A, pure): the letter comes from
// the unit's own title on a single-letter stage ('A' at CEC 10); a review
// round drills from another unit, so the letter is drawn by rng instead
// (R238 accepts this: a review draws any earlier letter, still good
// practice). Case follows the skill — Q2 (i), R238: lower and upper share
// the stage and R246 (5) orders lower first on a tie; there is no box gate.
import { pick, type Rng } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';
import { ALPHABET } from './item-shared';

const SINGLE_LETTER = /^[a-zA-Z]$/;

export function traceLetterItem(
  skillId: EnglishSkillId,
  _tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const base = SINGLE_LETTER.test(unit.title) ? unit.title : pick(rng, ALPHABET.split(''));
  const upper = skillId === 'en-trace-upper';
  return {
    kind: 'trace-letter',
    skillId,
    source: 'own',
    letter: upper ? base.toUpperCase() : base.toLowerCase(),
    case: upper ? 'upper' : 'lower',
  };
}
