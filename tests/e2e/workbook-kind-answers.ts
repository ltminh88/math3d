// A CEC or LOOK stage borrows three question kinds from the workbook: a letter pair, a word to
// spell, a true or false scene. A spec that plays such a stage answers those rounds with this and
// every other round with its own helper.
import type { Locator, Page } from '@playwright/test';
import { answerWorkbookRight } from './phone-landscape-tap-checks';

/** Answers the current round right when its kind is a borrowed one; false leaves it to the caller. */
export async function answeredWorkbookKind(
  page: Page,
  press: (target: Locator) => Promise<void>,
): Promise<boolean> {
  const expected = await page.evaluate(() => window.__game?.island.currentAnswer() ?? null);
  const spelled =
    expected?.kind === 'order-words' && expected.words.every((word) => word.length === 1);
  if (!spelled && expected?.kind !== 'true-false' && expected?.kind !== 'case-pair') return false;
  await answerWorkbookRight(page, page.locator('.english-run'), press);
  return true;
}
