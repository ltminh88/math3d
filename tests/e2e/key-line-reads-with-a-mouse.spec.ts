// With a mouse and a keyboard the question panel ends with a line that says which keys answer it. It
// was the smallest text of a level, 11 px; touch screens never show it.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'touch screens hide the line');
});

const LEVELS = ['forest', 'city', 'tower', ...STEP_CARD_LEVELS];

test('the line about the keys is at least 13 px high in every level', async ({ page }) => {
  test.setTimeout(SLOW_TEST_MS);
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ['field', ...LEVELS],
  );
  const sizes: Record<string, number> = {};
  for (const level of LEVELS) {
    await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
    const line = page.locator(`.${level}-keys`);
    await expect(line).toBeVisible();
    sizes[level] = await line.evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize));
    await page.locator('.level-leave').click();
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }
  const small = Object.entries(sizes).filter(([, size]) => size < 13);
  expect(small, JSON.stringify(sizes)).toEqual([]);
});
