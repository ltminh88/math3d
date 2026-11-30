// listen-choose-sentence generator — owned by expansion Phase 3B.
// This stub keeps the dispatch complete so the kind, the skill ids and the
// answer check exist as contracts; the planner never yields the kind until
// 3B fills the stage map (see `content/new-kind-stage-skills.ts`).
import type { Rng } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

export function listenSentenceItem(
  _skillId: EnglishSkillId,
  _tier: SkillTier,
  _unit: EnglishUnit,
  _rng: Rng,
): EnglishItem {
  throw new Error(
    'listen-choose-sentence generator is owned by expansion Phase 3B — not written yet',
  );
}
