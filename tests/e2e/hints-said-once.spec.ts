// A hint is read out exactly once: the controller announces it through the
// shared live region, so the hint box itself must not also be a live region
// (in the cave, market, number fort and workshop it was, and screen readers
// read every hint twice).
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'one project is enough');
});

const LEVELS = [
  'field',
  'forest',
  'city',
  'tower',
  'garden',
  'valley',
  'workshop',
  'cave',
  'market',
  'numberfort',
];

async function boot(page: Page): Promise<void> {
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    LEVELS,
  );
}

for (const level of LEVELS)
  test(`${level}: a hint is announced once`, async ({ page }) => {
    await boot(page);
    // The same questions every time: a run of the field may open with a plot to plant, and there
    // the hint stays locked.
    await page.evaluate(() => {
      let state = 1;
      Math.random = () => {
        state = (state * 16807) % 2147483647;
        return state / 2147483647;
      };
    });
    await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
    await expect(page.locator(`.${level}-panel, .reasoning-round`).first()).toBeVisible();
    const hintButton = page
      .locator(`.${level}-hint-button, .reasoning-round__hint, .field-tools .field-tool:last-child`)
      .first();
    await expect(hintButton).toBeVisible();
    if (!(await hintButton.isEnabled())) {
      // The field's hint unlocks after a first try.
      await page
        .locator('.field-panel button:visible')
        .nth(1)
        .click()
        .catch(() => undefined);
      await page.waitForTimeout(500);
    }
    await hintButton.click({ timeout: 15000 });
    const seen = await page.evaluate(() => {
      const areas = [...document.querySelectorAll('.hint-area')].filter(
        (el) => (el as HTMLElement).offsetParent !== null && el.textContent?.trim(),
      );
      return {
        liveAreas: areas.filter((el) => el.getAttribute('aria-live')).map((el) => el.className),
        hintText: areas.map((el) => el.textContent?.trim()).find(Boolean) ?? '',
        announced: document.querySelector('.kit-sr-only')?.textContent?.trim() ?? '',
      };
    });
    expect(seen.liveAreas, 'hint boxes that are also live regions').toEqual([]);
    expect(seen.hintText.length).toBeGreaterThan(0);
    await expect
      .poll(() =>
        page.evaluate(() => document.querySelector('.kit-sr-only')?.textContent?.trim() ?? ''),
      )
      .toContain(seen.hintText.slice(0, 24));
    await page.locator('.level-leave').click();
    await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  });
