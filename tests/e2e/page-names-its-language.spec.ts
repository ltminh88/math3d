// A screen reader picks its voice by the language the page names: an English page that calls itself
// Vietnamese is read out letter by letter.
import { expect, test } from '@playwright/test';
import { answerRight } from './island-run-play-helpers';
import { SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the same page on every device');
});

for (const lang of ['vi', 'en']) {
  test(`the page names the language it is shown in: ${lang}`, async ({ page }) => {
    await page.addInitScript((chosen) => {
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: chosen }));
    }, lang);
    await page.goto('/');
    await waitForStoreBoot(page, { timeout: SLOW_TEST_MS / 2 });
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
  });
}

test('in an English game the Vietnamese meaning of a word still names its own language', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' }));
  });
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: SLOW_TEST_MS / 2 });
  await page.locator('#play-english').tap();
  await page.locator('.english-home-card[data-stage="1"]').tap();
  await expect(page.locator('.english-run')).toBeVisible();
  await answerRight(page, true);
  await expect(page.locator('.english-gloss')).toBeVisible();
  await expect(page.locator('.english-gloss')).toHaveAttribute('lang', 'vi');
  await expect(page.locator('.english-gloss .english-word').first()).toHaveAttribute('lang', 'en');
});
