// Extra time for a Vietnamese question: 1.5 seconds for each syllable the
// child must read — the word asked about when it stands in letters, the
// syllables on word buttons and word cards, three for the build cards. The
// command does not count: the speaker reads it.
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { ReasoningItem } from '../reasoning/reasoning-types';
import { renderVietPrompt } from '../viet1/viet-strings';

export const MS_FOR_EACH_SYLLABLE = 1500;

interface VietReadingItem extends ReasoningItem {
  readonly kind?: string;
  readonly word?: string;
}

const syllables = (text: string): number =>
  text.trim() === '' ? 0 : text.trim().split(/\s+/).length;

/** Kinds whose word stands in letters for the child to read. */
const WORD_IN_LETTERS = new Set(['word-picture', 'split']);

export function vietReadingMs(item: ReasoningItem): number {
  const viet = item as VietReadingItem;
  if (!viet.kind) return 0;
  let count = 0;
  if (viet.word && WORD_IN_LETTERS.has(viet.kind)) count += syllables(viet.word);
  // The first syllable stands in letters beside the blank.
  if (viet.kind === 'fill-last') count += 1;
  // A sentence the child reads stands in the story, and so do a passage and the
  // question asked about it. The command itself is not counted: the speaker reads it.
  for (const name of ['sentence', 'passage', 'question'] as const) {
    const text = item.story.params?.[name];
    if (typeof text === 'string') count += syllables(text);
  }
  // Fill-word: the sentence stands beside its blank; the blank itself is not read.
  if (viet.kind === 'fill-word') {
    const blank = item.story.params?.blank;
    if (typeof blank === 'string')
      count += blank
        .trim()
        .split(/\s+/)
        .filter((token) => token !== '' && token !== '___').length;
  }
  for (const step of playableSteps(item)) {
    if (step.kind === 'choice')
      for (const option of step.options) {
        if (option.drawing) continue;
        count += syllables(renderVietPrompt(option.label));
      }
    else if (step.kind === 'order') {
      const rows = (step as { rows?: unknown }).rows;
      if (rows) count += 3;
      else for (const tile of step.tiles) count += syllables(renderVietPrompt(tile));
    } else if (step.kind === 'verdict') {
      // A statement already counted as the story sentence is read once, not twice.
      const statement = renderVietPrompt(step.statement);
      const told = item.story.params?.sentence;
      if (
        typeof told !== 'string' ||
        told.replace(/[.!?]$/, '') !== statement.replace(/[.!?]$/, '')
      )
        count += syllables(statement);
    } else if (step.kind === 'match') {
      // Joining words to words, both columns are read; a picture column has no letters.
      for (const card of step.left) count += syllables(renderVietPrompt(card));
      for (const card of step.right) {
        const text = renderVietPrompt(card.label);
        if (/\p{L}/u.test(text)) count += syllables(text);
      }
    }
    const asked = step.prompt?.params?.question;
    if (typeof asked === 'string' && asked !== item.story.params?.question)
      count += syllables(asked);
  }
  return count * MS_FOR_EACH_SYLLABLE;
}
