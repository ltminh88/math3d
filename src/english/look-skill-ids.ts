// Look 1 skill ids (two-modes Phase 1): the 33 `en-look-*` ids, pinned here
// in this order, never reordered (Phase 4 appends the entries in this order).
// 3 starter skills, 12 unit word skills, 12 unit pattern skills, 2 phonics
// skills, 4 new-kind skills (expansion Phase 0 appends them; 3B owns the
// content and the stage map — the ids are contracts only until then).
// Phase 1 only pins the list and the type — the entries are NOT
// registered yet (that would surface empty stickers early); Phase 4 does it.
// 2B appends 13 more: the Starter pattern skill + the 12 question-form
// pattern skills (the second bank per unit), after the 33.
import type { EnglishSkillId } from './english-types';

/** The 33 Look 1 skill ids, in pinned order (stages 1–8 teach these). */
export const LOOK_LEGACY_SKILL_IDS: readonly EnglishSkillId[] = Object.freeze([
  'en-look-starter-numbers',
  'en-look-starter-colors',
  'en-look-starter-greetings',
  ...([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const).map((n) => `en-look-u${n}-words` as const),
  ...([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const).map(
    (n) => `en-look-u${n}-pattern` as const,
  ),
  'en-look-phonics-initial',
  'en-look-phonics-short-vowels',
  'en-look-trace',
  'en-look-initial-sound-match',
  'en-look-listen-sentence',
  'en-look-read-answer',
]);

/** The 13 2B skill ids: the Starter "How are you?" pattern skill + the 12
 * question-form pattern skills (the second bank per unit). */
export const LOOK_2B_SKILL_IDS: readonly EnglishSkillId[] = Object.freeze([
  'en-look-starter-pattern',
  ...([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const).map(
    (n) => `en-look-u${n}-pattern-questions` as const,
  ),
]);

/** The 46 Look skill ids, in pinned order: the 33 legacy ids, then the 13 2B ids. */
export const LOOK_SKILL_IDS: readonly EnglishSkillId[] = Object.freeze([
  ...LOOK_LEGACY_SKILL_IDS,
  ...LOOK_2B_SKILL_IDS,
]);

/** The LOOK workbook's own skill ids (`en-lwb-*`), append-only; each lands with its generator. */
export const LOOK_WB_OWN_SKILL_IDS: readonly EnglishSkillId[] = Object.freeze([
  'en-lwb-true-false',
  'en-lwb-picture-order',
  'en-lwb-spell',
  'en-lwb-sentence-match',
  'en-lwb-word-search',
  'en-lwb-sentence-builder',
  'en-lwb-place-sticker',
  'en-lwb-color-by-text',
  'en-lwb-case-pair',
  'en-lwb-value-check',
]);

/** The workbook practises the LOOK skills plus its own. */
export const LOOK_WB_SKILL_IDS: readonly EnglishSkillId[] = Object.freeze([
  ...LOOK_SKILL_IDS,
  ...LOOK_WB_OWN_SKILL_IDS,
]);

/** The extra book practises the same skills as the workbook; it adds no skill id of its own. */
export const LOOK_EX_SKILL_IDS: readonly EnglishSkillId[] = LOOK_WB_SKILL_IDS;
