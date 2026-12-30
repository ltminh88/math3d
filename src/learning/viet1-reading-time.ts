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
  // A sentence the child reads stands in the story.
  const sentence = item.story.params?.sentence;
  if (typeof sentence === 'string') count += syllables(sentence);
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
    } else if (step.kind === 'verdict') count += syllables(renderVietPrompt(step.statement));
    else if (step.kind === 'match')
      for (const card of step.left) count += syllables(renderVietPrompt(card));
  }
  return count * MS_FOR_EACH_SYLLABLE;
}
