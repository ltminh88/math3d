// The "new version" prompt can appear at any moment after a deploy. Over a level it would
// cover the question and invite a reload that throws the run away, so it stays out of
// sight while a level owns the screen and comes back, still waiting, when the child
// returns to the world. The prompt only mounts under a service worker, which the e2e
// build leaves off, so the test reveals the prompt box the way `show()` does.
import { test } from '@playwright/test';
import { enterIsland, startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

test('an update prompt that arrives during a level waits until the child is back in the world', async ({
  page,
}) => {
  await startPlaying(page);
  await enterIsland(page, false);
  const prompt = page.locator('#sw-update-prompt');
  await page.evaluate(() => {
    const root = document.getElementById('sw-update-prompt') as HTMLElement;
    root.textContent = 'update waiting';
    root.hidden = false;
  });
  await expect(prompt).toBeHidden();
  expect(await prompt.evaluate((el) => (el as HTMLElement).hidden)).toBe(false);

  await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  await expect(prompt).toBeVisible();
});
