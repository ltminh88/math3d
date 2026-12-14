// Skill pools for an English run: the stage-map skills merged into a
// stage's planner pool, the earlier-stage review pool, and the unit that
// owns a reviewed skill. Pure lookups over the book; no DOM.

import { newKindStageSkills } from '../../english/content/new-kind-stage-skills';
import { traceStageSkills } from '../../english/content/trace-stage-skills';
import type { EnglishBook } from '../../english/english-books';
import type { EnglishSkillId, EnglishUnit } from '../../english/english-types';

/**
 * Stage-map skills for one stage (3A/3B, R238 (A)): the skills the 3A/3B
 * stage-skill maps schedule at this stage. The run merges them into the
 * planner pool — the maps have no other consumer in production code, so
 * filling a map alone would leave its kind unreachable at its own stage.
 */
export function stageMapSkills(book: EnglishBook, stage: number): readonly EnglishSkillId[] {
  return [...traceStageSkills(book.id, stage), ...newKindStageSkills(book.id, stage)];
}

/** Skills of stages before `stage`, in stage order, deduped (the review pool). */
export function earlierSkillIds(book: EnglishBook, stage: number): EnglishSkillId[] {
  const seen = new Set<EnglishSkillId>();
  const out: EnglishSkillId[] = [];
  for (let s = 1; s < stage; s++) {
    for (const skillId of [...book.unitForStage(s).skillIds, ...stageMapSkills(book, s)]) {
      if (!seen.has(skillId)) {
        seen.add(skillId);
        out.push(skillId);
      }
    }
  }
  return out;
}

/**
 * The unit that owns `skillId` among the stages before `stage` — a review
 * round drills the skill from its own unit's words. A stage-map skill (3A
 * trace, 3B new kinds) owns no unit's `skillIds`, so the map is searched
 * too (R271: without it the review fell back to the current unit and the
 * initial-sound generator threw "no answer word" at the recog stages).
 * Falls back to the current unit when no earlier unit owns the skill.
 */
export function unitForSkill(
  book: EnglishBook,
  stage: number,
  skillId: EnglishSkillId,
): EnglishUnit {
  // Three passes. A review unit's skillIds is the blanket catalog, not the
  // skill's home — so first look for a real (non-review) home: a unit that
  // lists the skill, or a stage map that does. Then a review stage whose map
  // introduces the skill (Look 17 for initial-sound). Only if the skill
  // lives nowhere else (e.g. the VR1 numbers topic, which only the stage-8
  // review catalog lists) fall back to a review unit's catalog. R271: CEC 14
  // reviews initial-sound from stage 10 'A', Look 49 from stage 17 — not
  // from the whole-bank review unit, and never from the current recog unit.
  const home = (s: number): EnglishUnit => book.unitForStage(s);
  const inUnit = (s: number): boolean => home(s).skillIds.includes(skillId);
  const inMap = (s: number): boolean => stageMapSkills(book, s).includes(skillId);
  const isReview = (s: number): boolean => home(s).kind === 'review';
  for (let s = 1; s < stage; s++) {
    if (!isReview(s) && (inUnit(s) || inMap(s))) return home(s);
  }
  for (let s = 1; s < stage; s++) {
    if (isReview(s) && inMap(s)) return home(s);
  }
  for (let s = 1; s < stage; s++) {
    if (isReview(s) && inUnit(s)) return home(s);
  }
  return book.unitForStage(stage);
}
