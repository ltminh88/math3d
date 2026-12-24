// Gentle Vietnamese feedback for a wrong English answer (Phase 1B, pure).
// One generic sentence per item kind; it never names the answer, the right
// choice, or the right letter. The caller translates the returned key with
// `tei` (english-island namespace) — the key stays stable for later lanes
// that want mistake-specific feedback (e.g. confusable b/d).
import type { EnglishItem } from '../english-types';

export type EnglishWrongFeedbackKey =
  | 'wrongListen'
  | 'wrongLetter'
  | 'wrongFill'
  | 'wrongPairs'
  | 'wrongOrder'
  | 'wrongSpell'
  | 'wrongTrace'
  | 'wrongListenSentence'
  | 'wrongRead'
  | 'wrongInitialSound'
  | 'wrongTrueFalse'
  | 'wrongPictureOrder'
  | 'wrongWordSearch'
  | 'wrongSentenceBuilder'
  | 'wrongPlaceSticker'
  | 'wrongColorByText'
  | 'wrongCasePair'
  | 'wrongValueCheck';

export function englishWrongFeedback(item: EnglishItem): EnglishWrongFeedbackKey {
  switch (item.kind) {
    case 'listen-pick-picture':
      return 'wrongListen';
    case 'letter-pick':
      return 'wrongLetter';
    case 'fill-pattern':
      return 'wrongFill';
    case 'match-pairs':
      return 'wrongPairs';
    case 'order-words':
      // Spelling (workbook or lent, phase 2): letter tiles under a picture,
      // on a words skill — a pattern skill's sentence keeps the words line.
      return item.picture !== undefined &&
        item.words.every((word) => /^[a-z]$/.test(word)) &&
        !item.skillId.includes('-pattern')
        ? 'wrongSpell'
        : 'wrongOrder';
    case 'trace-letter':
      return 'wrongTrace';
    case 'listen-choose-sentence':
      return 'wrongListenSentence';
    case 'read-and-answer':
      return 'wrongRead';
    case 'same-initial-sound':
      return 'wrongInitialSound';
    case 'true-false':
      return 'wrongTrueFalse';
    case 'number-pictures':
      return 'wrongPictureOrder';
    case 'word-search':
      return 'wrongWordSearch';
    case 'sentence-builder':
      return 'wrongSentenceBuilder';
    case 'place-sticker':
      return 'wrongPlaceSticker';
    case 'color-by-text':
      return 'wrongColorByText';
    case 'case-pair':
      return 'wrongCasePair';
    case 'value-check':
      return 'wrongValueCheck';
  }
}
