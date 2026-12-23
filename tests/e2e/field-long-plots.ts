// Enters the Field at a chosen stage with its longest plots due, and answers on its number pad.
import type { Page } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';

/**
 * The longest plots of the two tables: only they are due, all the others are known by heart, so
 * the five rounds of a run ask about these five. No square is among them: a square plot is only
 * ever planted, never asked about in sums.
 */
const LONG_PLOTS = ['3x8', '3x9', '3x10', '4x9', '4x10'];
const FACTS = Object.fromEntries(
  [3, 4].flatMap((rows) =>
    Array.from({ length: 10 }, (_, i) => {
      const plot = `${Math.min(rows, i + 1)}x${Math.max(rows, i + 1)}`;
      return [`mul:${plot}`, { box: LONG_PLOTS.includes(plot) ? 1 : 5, attempts: 1, correct: 1 }];
    }),
  ),
);

export const fieldState = (page: Page) => page.evaluate(() => window.__field?.state());

export async function enterFieldWithLongPlots(page: Page, stage: number): Promise<void> {
  await startPlaying(page);
  await page.evaluate(
    async ({ stars, facts }) => {
      await window.__game?.seedProgress({
        bridgeComplete: true,
        completedLevels: stars.length > 0 ? ['field'] : [],
      });
      if (stars.length > 0) await window.__game?.seedStageProgress('field', stars);
      await window.__game?.seedFactStats(facts);
      window.__game?.enterLevel('field' as never);
    },
    { stars: Array.from({ length: stage - 1 }, () => 2), facts: FACTS },
  );
}

export async function typeNumber(page: Page, number: number | undefined): Promise<void> {
  for (const digit of String(number))
    await page.locator('.field-pad').getByRole('button', { name: digit, exact: true }).tap();
  await page.locator('.field-pad .kit-pad__key--ok').tap();
}
