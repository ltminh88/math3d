// Which stages teach tracing (3A owns the entries): CEC stages 9–49
// single-letter units and Look review/phonics stages. Empty until 3A fills
// it — the planner treats an unmapped trace skill as unplannable, so no
// stage-8 run can yield a `trace-letter` round before the generator exists.
import type { EnglishBookId, EnglishSkillId } from '../english-types';

const TRACE_STAGE_SKILLS: Readonly<Record<string, readonly EnglishSkillId[]>> = Object.freeze({});

export function traceStageSkills(book: EnglishBookId, stage: number): readonly EnglishSkillId[] {
  return TRACE_STAGE_SKILLS[`${book}:${stage}`] ?? [];
}

/** Every trace skill mapped at any stage (the planner's availability check). */
export function mappedTraceSkills(): ReadonlySet<EnglishSkillId> {
  return new Set(Object.values(TRACE_STAGE_SKILLS).flat());
}
