// trace-letter generator — owned by expansion Phase 3A (letter tracing).
// This stub keeps the dispatch complete so the kind, the skill ids and the
// answer check exist as contracts; the planner never yields the kind until
// 3A fills the stage map (see `content/trace-stage-skills.ts`).
import type { Rng } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

export function traceLetterItem(
  _skillId: EnglishSkillId,
  _tier: SkillTier,
  _unit: EnglishUnit,
  _rng: Rng,
): EnglishItem {
  throw new Error('trace-letter generator is owned by expansion Phase 3A — not written yet');
}
