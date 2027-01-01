// Which of a child's keys may stand in the daily set (daily-planner.ts): the child may open the
// content, the gate of its English book is open, and the daily item builder can draw it.
import { isEnglishSkillPlannable, kindsForSkill } from '../english/engine/item-planner';
import type { EnglishSkillId } from '../english/english-types';
import { LOOK_SKILL_IDS } from '../english/look-skill-ids';
import { isReadingSkill } from '../viet3/reading-stages';
import type { ContentAccess } from './content-access';
import type { FactKey } from './fact-key';
import { isSkillKey, parseKey } from './fact-key';
import { skillEntry } from './skill-catalog';

/** True when the key is an English Island skill (family from the catalog, never the id). */
export const isEnglishKey = (key: FactKey): boolean => {
  const parsed = parseKey(key);
  return parsed?.op === 'skill' && skillEntry(parsed.id)?.family === 'english';
};

/** True when the key is a Look 1 skill (the Look book's id list). */
const isLookKey = (key: FactKey): boolean => {
  const parsed = parseKey(key);
  return parsed?.op === 'skill' && (LOOK_SKILL_IDS as readonly string[]).includes(parsed.id);
};

/**
 * True for a grade-1 maths skill. Matched on the raw key, so an id this version does not know yet
 * is never taken for the big map's math.
 */
export const isGrade1MathsKey = (key: FactKey): boolean => key.startsWith('sk:g1-');

/** True for a grade-1 Vietnamese skill, matched on the raw key like grade-1 maths. */
export const isVietKey = (key: FactKey): boolean => key.startsWith('sk:viet1-');

/** True for a grade-3 Vietnamese skill, matched on the raw key like grade-1 Vietnamese. */
export const isViet3Key = (key: FactKey): boolean => key.startsWith('sk:viet3-');

/** True when the key's book gate is open: CEC keys need the island, Look keys need Look. */
export const bookGateOpen = (
  key: FactKey,
  islandUnlocked: boolean,
  lookUnlocked: boolean,
): boolean => {
  if (isLookKey(key)) return lookUnlocked;
  if (isEnglishKey(key)) return islandUnlocked;
  return true;
};

/** True when the child may open the key's content: grade-1 maths or Vietnamese, its English book, or math. */
export const keyAllowed = (
  key: FactKey,
  access: ContentAccess | undefined,
  grade1Maths: boolean,
  viet1 = false,
  viet3 = false,
): boolean => {
  // A skill only a newer version knows has no question here: the run would break on it.
  if (key.startsWith('sk:') && !isSkillKey(key)) return false;
  if (isGrade1MathsKey(key)) return grade1Maths;
  if (isVietKey(key)) return viet1;
  // A reading stage stands beside its text: it never stands in the daily set.
  if (isViet3Key(key)) return viet3 && !isReadingSkill(key.slice(3));
  if (!access) return true;
  if (isLookKey(key)) return access.books.includes('look');
  if (isEnglishKey(key)) return access.books.includes('cec');
  return access.math;
};

/**
 * True when an English skill key can be played: a skill whose kinds
 * are all new kinds no stage map schedules can hold no attempts in practice,
 * but a stale or hand-edited stat must not surface it in daily practice —
 * the daily item builder would hit the still-stub generator for its kind.
 */
export const isPlayableEnglishKey = (key: FactKey): boolean => {
  const parsed = parseKey(key);
  if (parsed?.op !== 'skill' || !isEnglishKey(key)) return true;
  return isEnglishSkillPlannable(parsed.id as EnglishSkillId);
};

/** True when the key is a trace skill (its only kind is trace-letter). */
export const isTraceKey = (key: FactKey): boolean => {
  const parsed = parseKey(key);
  return (
    parsed?.op === 'skill' && kindsForSkill(parsed.id as EnglishSkillId).includes('trace-letter')
  );
};
