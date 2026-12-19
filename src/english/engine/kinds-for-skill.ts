// Which item kinds a skill can generate. Rules match by prefix, so
// exact ids (the LOOK workbook's `en-lwb-*` first) stand before the prefix rules.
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
