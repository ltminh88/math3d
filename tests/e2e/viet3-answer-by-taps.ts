// A Vietnamese question of the daily sitting, answered by taps. The cards of a sorting board go into
// their groups here; every other kind is answered as any daily question is.
import type { Locator, Page } from '@playwright/test';
import { expect } from './legacy-live-save-fixtures';
import { answerDailyQuestion } from './play-part-of-a-run';

/** Lays every card into its group, then hands the board in. */
export async function sortIntoGroups(row: Locator, groupOf: readonly number[]): Promise<void> {
  for (const [card, group] of groupOf.entries()) {
    await row.locator(`[data-left="${card}"]`).tap();
    await row.locator(`[data-right="${group}"]`).tap();
  }
  await row.locator('.kit-match__done').tap();
}

export async function answerDailyVietnamese(page: Page): Promise<void> {
  const steps = await page.evaluate(() => window.__daily?.steps() ?? null);
  const step = steps?.[0];
  // More cards than places to lay them: a sorting board, not pairs to match.
  if (step?.kind !== 'match' || step.left.length <= step.right.length)
    return answerDailyQuestion(page);
  const content = page.locator('#dialog-content');
  await sortIntoGroups(content.locator('.daily-steps .kit-step').first(), step.pairs);
  await expect(content.locator('.feedback')).toHaveClass(/success/);
}
