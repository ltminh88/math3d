// Which item kinds a skill can generate. Rules match by prefix, so
// exact ids (the LOOK workbook's `en-lwb-*` first) stand before the prefix rules.
import { WORKBOOK_ONLY_SKILL_PREFIX } from '../../learning/workbook-only-keys';
import { EXTRA_KIND_ITEM_KIND, type ExtraKind } from '../content/extra-kinds-by-stage';
import { mappedNewKindSkills } from '../content/new-kind-stage-skills';
import { mappedTraceSkills } from '../content/trace-stage-skills';
import type { EnglishItemKind, EnglishSkillId } from '../english-types';
import { LOOK_WB_OWN_SKILL_IDS } from '../look-skill-ids';

/** The one kind each workbook-own skill makes. */
const LOOK_WB_OWN_KINDS: Readonly<Record<string, EnglishItemKind>> = {
  'en-lwb-true-false': 'true-false',
  'en-lwb-picture-order': 'number-pictures',
  'en-lwb-spell': 'order-words',
  'en-lwb-sentence-match': 'match-pairs',
  'en-lwb-word-search': 'word-search',
  'en-lwb-sentence-builder': 'sentence-builder',
  'en-lwb-place-sticker': 'place-sticker',
  'en-lwb-color-by-text': 'color-by-text',
  'en-lwb-case-pair': 'case-pair',
  'en-lwb-value-check': 'value-check',
};

/** Which item kinds a skill can generate (2A owns the word/sentence banks). */
export function kindsForSkill(skillId: EnglishSkillId): readonly EnglishItemKind[] {
  if (LOOK_WB_OWN_SKILL_IDS.includes(skillId)) {
    const kind = LOOK_WB_OWN_KINDS[skillId];
    if (!kind) throw new Error(`kindsForSkill: no kind for workbook skill ${skillId}`);
    return [kind];
  }
  // The four new-kind skills first: the old prefix rules below would
  // mis-capture them (`en-look-trace` → the Look fallthrough, the CEC three
  // → the order/fill default).
  if (skillId === 'en-trace-lower' || skillId === 'en-trace-upper' || skillId === 'en-look-trace')
    return ['trace-letter'];
  if (skillId === 'en-initial-sound-match' || skillId === 'en-look-initial-sound-match')
    return ['same-initial-sound'];
  if (skillId === 'en-listen-sentence' || skillId === 'en-look-listen-sentence')
    return ['listen-choose-sentence'];
  if (skillId === 'en-look-read-answer') return ['read-and-answer'];
  if (skillId.startsWith('en-letters-') || skillId.startsWith('en-sounds-')) {
    return ['letter-pick'];
  }
  if (skillId === 'en-alphabet-order') return ['letter-pick'];
  if (skillId.startsWith('en-words-') || skillId.startsWith('en-topic-')) {
    return ['listen-pick-picture', 'match-pairs'];
  }
  // Look 1 (Phase 4): pattern skills order/fill their own sentences; phonics
  // skills pick letters; every other Look skill is a word skill. 2B adds the
  // question-form pattern skills (`-pattern-questions`); the Starter pattern
  // skill ends with `-pattern`, so the rule below already covers it.
  if (skillId.startsWith('en-look-')) {
    if (skillId.endsWith('-pattern') || skillId.endsWith('-pattern-questions'))
      return ['order-words', 'fill-pattern'];
    if (skillId.startsWith('en-look-phonics-')) return ['letter-pick'];
    return ['listen-pick-picture', 'match-pairs'];
  }
  return ['order-words', 'fill-pattern'];
}

/** One plannable kind of a skill: its own kinds plus any lent extra kinds. */
export interface KindChoice {
  readonly kind: EnglishItemKind;
  readonly extraKind?: ExtraKind;
}

/** The skill's own kinds first, then its lent kinds (phase 2). */
export function kindChoicesFor(
  skillId: EnglishSkillId,
  extra: readonly ExtraKind[],
): readonly KindChoice[] {
  const own = kindsForSkill(skillId).map((kind) => ({ kind }));
  // Own kinds weigh triple against lent ones: the lent pools are small, and
  // at equal weight they displaced more distinct questions than they added
  // (measured on LOOK "Từ mới" stages, 200 runs each).
  return [
    ...own,
    ...(extra.length > 0 ? [...own, ...own] : []),
    ...extra.map((extraKind) => ({ kind: EXTRA_KIND_ITEM_KIND[extraKind], extraKind })),
  ];
}

/** The four expansion kinds (3A/3B): only plannable once a stage map schedules them. */
const NEW_KINDS: readonly EnglishItemKind[] = [
  'trace-letter',
  'listen-choose-sentence',
  'read-and-answer',
  'same-initial-sound',
];

/**
 * True when a run can yield a round for this skill (R204): a skill whose
 * kinds are all new kinds is plannable only once a stage map schedules it
 * (3A/3B fill the maps). Until then no run can play it, so the sticker book
 * hides it and daily practice never picks it. A review-only skill such as
 * `en-alphabet-order` IS plannable — its kind is playable, only its stage is
 * the review — so "has a stage" alone would hide a skill the child can earn.
 * A LOOK workbook skill (`en-lwb-*`) plays only from a workbook stage script.
 */
export function isEnglishSkillPlannable(skillId: EnglishSkillId): boolean {
  if (skillId.startsWith(WORKBOOK_ONLY_SKILL_PREFIX)) return false;
  if (!kindsForSkill(skillId).every((k) => NEW_KINDS.includes(k))) return true;
  return mappedTraceSkills().has(skillId) || mappedNewKindSkills().has(skillId);
}

