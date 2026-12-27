// One wrong answer on an English board of any kind, given as a child gives it: the wrong choice, two
// cards that do not belong together, the right ones in the wrong order.
import type { Locator, Page } from '@playwright/test';
import { currentAnswer } from './look-wb-variants-helpers';
import type { Press } from './two-profiles-stand-in';

/** A text that says `words` and nothing else. */
const whole = (words: string): RegExp =>
  new RegExp(`^\\s*${words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);

/**
 * Answers the question in `root` wrong. False where that cannot be done with taps (a letter to
 * trace); the question must be as it was asked, without a hint and without a try.
 */
export async function answerBoardWrong(page: Page, root: Locator, press: Press): Promise<boolean> {
  const right = await currentAnswer(page);
  if (!right) throw new Error('no answer');
  const check = root.locator(':is(.english-check, .english-sb-check)').first();
  if ('index' in right) {
    const choices = root.locator('.english-choice-grid .english-choice, .english-cp-option');
    await press(choices.nth(right.index === 0 ? 1 : 0));
    if (await check.isVisible()) await press(check);
    return true;
  }
  switch (right.kind) {
    case 'true-false':
      await press(root.locator(`.english-tf-choice[data-tf="${!right.value}"]`));
      return true;
    case 'match-pairs': {
      const [first, second] = right.pairs;
      if (!first || !second) throw new Error('fewer than two pairs');
      const words = root.locator('.english-pair-word');
      await press(words.filter({ hasText: whole(first.word) }).first());
      await press(root.locator(`.english-pair-picture[aria-label="${second.word}"]`));
      return true;
    }
    case 'order-words':
    case 'sentence-builder': {
      const cards = right.kind === 'order-words' ? right.words : right.cards;
      const left = root.locator('.english-bank .english-tile:not([disabled])');
      for (const card of [...cards].reverse())
        await press(left.filter({ hasText: whole(card) }).first());
      await press(check);
      return true;
    }
    case 'same-initial-sound': {
      const cards = root.locator('.english-initial-sound-grid button');
      const words = await cards.evaluateAll((all) => all.map((card) => card.ariaLabel ?? ''));
      await press(cards.nth(words.findIndex((word) => !right.words.includes(word))));
      await press(check);
      return true;
    }
    case 'number-pictures':
      for (const picture of [...right.order].reverse())
        await press(root.locator(`.english-np-picture[data-picture-index="${picture}"]`));
      await press(check);
      return true;
    case 'place-sticker':
      await press(root.locator(`.english-ps-sticker[data-sticker-index="${right.sticker}"]`));
      await press(root.locator('.english-ps-place').nth(right.place === 0 ? 1 : 0));
      await press(check);
      return true;
    case 'color-by-text':
      await press(root.locator('.english-cbt-swatch').nth(right.color === 0 ? 1 : 0));
      await press(root.locator(`.english-cbt-object[data-object-index="${right.object}"]`));
      await press(check);
      return true;
    case 'word-search': {
      const cells = root.locator('.english-ws-cell');
      const [word] = right.words;
      if (!word) throw new Error('no word to look for');
      await press(cells.nth(word.from));
      await press(cells.nth((word.to + 1) % (await cells.count())));
      return true;
    }
    default:
      return false;
  }
}
