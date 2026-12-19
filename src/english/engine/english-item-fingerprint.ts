// English item identity (question-bank E1): what a child recognises as "the same
// question" — the kind, the visible prompt and the right answer. Choices, distractors,
// their order, the skill and the source are not part of it. The repeat meter and
// (from E2) the run's fresh draw share this one fingerprint.
import type { EnglishItem } from '../english-types';

const sorted = (values: readonly string[]): string => [...values].sort().join(',');

const clauseOf = (line: string): string => line.replace(/\.$/, '').replace(/^We /, 'we ');

/** A picture story's steps as clauses, whether shown as its lines or as the
 * "First …, then …" description (`describedOrder`): one story, one key. */
function storyKey(lines: readonly string[]): string {
  const described = /^First (.+?), then (.+)\.$/.exec(lines[0] ?? '');
  const clauses = described
    ? [described[1], described[2], ...lines.slice(1).map((l) => clauseOf(l.replace(/^Then /, '')))]
    : lines.map(clauseOf);
  return clauses.join('/');
}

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
      return `${item.sentence}|${item.answer}|${sorted(item.pictures)}`;
    case 'number-pictures':
      return storyKey(item.lines);
    case 'word-search':
      return sorted(item.words.map((w) => w.word));
    case 'sentence-builder':
      return item.cards.join(' ');
    case 'place-sticker':
      return `${item.instruction}|${item.stickers[item.answerSticker]?.word ?? ''}|${
        item.places[item.answerPlace]?.phrase ?? ''
      }`;
    case 'color-by-text':
      return `${item.sentence}|${item.colors[item.answerColor]?.word ?? ''}|${
        item.objects[item.answerObject]?.word ?? ''
      }`;
    case 'case-pair':
      return `${item.prompt}|${item.letter}`;
    case 'value-check':
      // One item per unit; the scenes a play drew are its choices, never its identity,
      // and the clip data never rides in a signature.
      return `${item.unit}|${item.sentence}`;
  }
}

/** The kind, visible prompt and right answer of one English item, as a string. */
export function englishItemSignature(item: EnglishItem): string {
  return `${item.kind}|${promptAndAnswer(item)}`;
}

/** FNV-1a 32-bit hash of a signature string, as an unsigned number. */
export function fingerprintOf(signature: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < signature.length; i++) {
    hash ^= signature.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** The item's fingerprint: the hash of its signature. */
export function englishItemFingerprint(item: EnglishItem): number {
  return fingerprintOf(englishItemSignature(item));
}
