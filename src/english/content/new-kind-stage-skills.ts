// Which stages teach the three 3B kinds (3B owns the entries): CEC letter
// units → `en-initial-sound-match`, `en-listen-sentence`; Look W/P stages →
// `en-look-listen-sentence`, R stages → `en-look-read-answer`, review stages
// → `en-look-initial-sound-match`. Empty until 3B fills it — the planner
// treats an unmapped skill as unplannable, so no stage-8 run can yield one
// of these kinds before its generator exists.
import type { EnglishBookId, EnglishSkillId } from '../english-types';

const NEW_KIND_STAGE_SKILLS: Readonly<Record<string, readonly EnglishSkillId[]>> = Object.freeze(
  {},
);

export function newKindStageSkills(book: EnglishBookId, stage: number): readonly EnglishSkillId[] {
  return NEW_KIND_STAGE_SKILLS[`${book}:${stage}`] ?? [];
}

/** Every 3B-kind skill mapped at any stage (the planner's availability check). */
export function mappedNewKindSkills(): ReadonlySet<EnglishSkillId> {
  return new Set(Object.values(NEW_KIND_STAGE_SKILLS).flat());
}
