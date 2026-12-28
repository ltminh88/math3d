// A parent of the grade-1 child finds the maths progress in the settings, beside switch
// player so the dialog does not grow: one row per block met, stages passed counted. The
// grade-3 child's settings have no such button.
import { type Page, test } from '@playwright/test';
import { expect, pickProfile, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE1_NAME, GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one touch project; sizes are set below');
});

const BUTTON = '#grade1-maths-progress';

async function openSettings(page: Page): Promise<void> {
  await page.locator('#settings').tap();
  await waitDialogSettled(page);
}

test('the settings open the maths progress of the grade-1 child only', async ({
  page,
  browser,
}) => {
  await page.addInitScript(() => {
    globalThis.__MATH1_READY__ = true;
  });
  await openAs(page, GRADE1_NAME);
  await page.evaluate(() => window.__game?.seedStageProgress('math1', [2, 1]));
  await openSettings(page);
  await expect(page.locator(BUTTON)).toBeVisible();

  for (const [width, height] of [
    [1194, 834],
    [834, 1194],
    [412, 839],
  ] as const)
    await test.step(`${width}x${height}`, async () => {
      await page.setViewportSize({ width, height });
      const seen = await page.evaluate((button) => {
        const box = (selector: string) =>
          (document.querySelector(selector) as HTMLElement).getBoundingClientRect();
        const [progress, switchPlayer] = [box(button), box('#switch-player')];
        const content = document.querySelector('#dialog-content') as HTMLElement;
        return {
          sameRow:
            Math.abs(progress.top - switchPlayer.top) < 1 && switchPlayer.left >= progress.right,
          height: Math.min(progress.height, switchPlayer.height),
          scrolls: content.scrollHeight - content.clientHeight,
        };
      }, BUTTON);
      expect(seen.sameRow, 'side by side with switch player').toBe(true);
      expect(seen.height).toBeGreaterThanOrEqual(44);
      if (width > 700 && height > 600) expect(seen.scrolls).toBeLessThanOrEqual(1);
      await page.screenshot({ path: `/tmp/grade1-progress-settings-vi-${width}x${height}.png` });
    });

  await page.setViewportSize({ width: 1194, height: 834 });
  await page.locator(BUTTON).tap();
  await waitDialogSettled(page);
  await expect(page.locator('#dialog-title')).toHaveText('Toán lớp 1');
  await expect(page.locator('.g1-progress-row')).toHaveCount(1);
  await expect(page.locator('.g1-progress-row')).toContainText('Số đến 10');
  await expect(page.locator('.g1-progress-row')).toContainText('Đã qua 2/6 chặng');
  await page.screenshot({ path: '/tmp/grade1-progress-vi-1194x834.png' });

  // The other child's settings stay as they were.
  await page.locator('#close-dialog').tap();
  await openSettings(page);
  await page.locator('#switch-player').tap();
  await pickProfile(page, GRADE3_NAME);
  await openSettings(page);
  await expect(page.locator(BUTTON)).toHaveCount(0);

  // The same rows in English.
  const context = await browser.newContext({
    locale: 'en-US',
    viewport: { width: 1194, height: 834 },
    hasTouch: true,
  });
  const english = await context.newPage();
  await english.addInitScript(() => {
    globalThis.__MATH1_READY__ = true;
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' }));
  });
  await openAs(english, GRADE1_NAME);
  await english.evaluate(() => window.__game?.seedStageProgress('math1', [2, 1]));
  await openSettings(english);
  await expect(english.locator(BUTTON)).toContainText('Grade 1 maths');
  for (const [width, height] of [
    [1194, 834],
    [834, 1194],
    [412, 839],
  ] as const) {
    await english.setViewportSize({ width, height });
    await english.screenshot({
      path: `/tmp/grade1-progress-settings-en-${width}x${height}.png`,
    });
  }
  await english.setViewportSize({ width: 1194, height: 834 });
  await english.locator(BUTTON).tap();
  await waitDialogSettled(english);
  await expect(english.locator('.g1-progress-row')).toContainText('Numbers to 10');
  await expect(english.locator('.g1-progress-row')).toContainText('2 of 6 stages passed');
  await english.screenshot({ path: '/tmp/grade1-progress-en-1194x834.png' });
  await context.close();
});
