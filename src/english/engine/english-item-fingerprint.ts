// English item identity (question-bank E1): what a child recognises as "the same
// question" — the kind, the visible prompt and the right answer. Choices, distractors,
// their order, the skill and the source are not part of it. The repeat meter and
// (from E2) the run's fresh draw share this one fingerprint.
import type { EnglishItem } from '../english-types';

const sorted = (values: readonly string[]): string => [...values].sort().join(',');

function promptAndAnswer(item: EnglishItem): string {
  switch (item.kind) {
    case 'listen-pick-picture':
      return item.word;
    case 'match-pairs':
      return sorted(item.pairs.map((p) => p.word));
    case 'order-words':
      return `${item.words.join(' ')}|${item.question ?? ''}|${item.picture ?? ''}`;
    case 'fill-pattern':
      return `${item.sentence.join(' ')}|${item.blankIndex}|${item.question ?? ''}|${item.picture ?? ''}`;
    case 'letter-pick':
      return `${item.prompt}|${item.answer}`;
    case 'trace-letter':
      return `${item.letter}|${item.case}`;
    case 'listen-choose-sentence':
      return item.sentence;
    case 'read-and-answer':
      return `${item.text.join('/')}|${item.question}|${item.answer}`;
    case 'same-initial-sound':
      return `${item.sound}|${sorted(item.answers)}`;
    case 'true-false':
      return `${item.sentence}|${item.answer}|${item.pictures.join(',')}`;
    case 'number-pictures':
      return item.lines.join('/');
    case 'word-search':
      return sorted(item.words.map((w) => w.word));
    case 'sentence-builder':
      return item.cards.join(' ');
  }
}

/** The kind, visible prompt and right answer of one English item, as a string. */
export function englishItemSignature(item: EnglishItem): string {
  return `${item.kind}|${promptAndAnswer(item)}`;
}

/** FNV-1a 32-bit hash of the item's signature, as an unsigned number. */
export function englishItemFingerprint(item: EnglishItem): number {
  const sig = englishItemSignature(item);
  let hash = 0x811c9dc5;
  for (let i = 0; i < sig.length; i++) {
    hash ^= sig.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
