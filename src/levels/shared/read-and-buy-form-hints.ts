// Hint rungs 2-3 for reading a fraction, reading one cell of a table and the shopping stories,
// picked by the form of the question the child is on (the story and the step prompt). Keys are
// bare, in the mixed table; the caller picks the table.
import type { PracticeItem } from '../../practice/practice-scene';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { MixedRungs } from './mixed-form-hints';

const SKILLS: ReadonlySet<string> = new Set(['fraction-read', 'money-wp', 'table-read']);

/** Stories that buy two kinds of things: price times how many, twice, then one sum. */
const TWO_KINDS: ReadonlySet<string> = new Set(['wpTwoStory', 'wpGiftStory']);

export function readAndBuyFormHint(item: PracticeItem, stepIndex: number): MixedRungs | null {
  if (!SKILLS.has(item.skillId)) return null;
  const ask = playableSteps(item)[stepIndex]?.prompt.key ?? '';
  // The fraction prompts name the fraction itself: "1/7" is read, "một phần bảy" is written.
  if (ask === 'frac') return ['lookFracReadSymbol', 'planFracReadSymbol'];
  if (ask.startsWith('word_')) return ['lookFracWriteWords', 'planFracWriteWords'];
  switch (ask) {
    case 'askTableCell':
      return ['lookTableCell', 'planTableCell'];
    case 'askTableCellRow':
      return ['lookTableCellRow', 'planTableCellRow'];
    case 'askSaveTotal':
      return ['lookMoneySaveDays', 'planMoneySaveDays'];
    case 'askWpTotal':
      return TWO_KINDS.has(item.story.key)
        ? ['lookMoneyTwoKinds', 'planMoneyTwoKinds']
        : ['lookMoneyChangeTotal', 'planMoneyChangeTotal'];
    case 'askWpLeft':
      return ['lookMoneyLeft', 'planMoneyLeft'];
    default:
      return null;
  }
}
