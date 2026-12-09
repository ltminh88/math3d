// Parent "Tiến bộ" tab in the sticker book: seeded focus skills show weakest first
// with counted accuracy, ladder step and (no) labelled bugs; non-focus skills stay
// out. The seeds carry no recent window, so the tab shows the lifetime percent
// (30% / 90%); the counted last-10 window is covered by the unit tests.
// Tap-only on tablet; the tab reads in English in English mode.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const tapOrClick = async (page: Page, selector: string, touch: boolean): Promise<void> => {
  const locator = page.locator(selector);
  if (touch) await locator.tap();
  else await locator.click();
};

async function play(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

/** Weak add/sub skill first, strong length skill second, non-focus skill absent. */
const SEED = {
  'sk:add-sub-1000': { box: 2, attempts: 10, correct: 3 },
  'sk:meas-len-convert': { box: 4, attempts: 10, correct: 9 },
  'sk:wp-times-then-add': { box: 1, attempts: 5, correct: 0 },
};

async function openProgressTab(page: Page, touch: boolean): Promise<void> {
  await play(page);
  await page.evaluate((s) => window.__game?.seedFactStats(s), SEED);
  await tapOrClick(page, '#sticker-book-button', touch);
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  // The dialog pops in (0.3 s scale animation): measure only once it settles,
  // or the tab reads ~42.7 px mid-animation instead of its 44 px target.
  await waitDialogSettled(page);
  const tab = page.locator('[data-progress]');
  const box = await tab.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
  await tapOrClick(page, '[data-progress]', touch);
  await expect(page.locator('.progress-view')).toBeVisible();
}

test('progress tab: weak focus skill first with accuracy and ladder', async ({
  page,
}, testInfo) => {
  const touch = testInfo.project.name !== 'desktop-chromium';
  await openProgressTab(page, touch);
  await expect(page.locator('[data-progress]')).toHaveText('Tiến bộ');
  const rows = page.locator('.progress-row');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toHaveAttribute('data-skill', 'add-sub-1000');
  await expect(rows.nth(0)).toContainText('Cộng trừ trong 1000');
  await expect(rows.nth(0)).toContainText('30% đúng');
  await expect(rows.nth(0)).toContainText('Bậc 2/5');
  await expect(rows.nth(0)).toContainText('Chưa thấy lỗi lặp lại.');
  await expect(rows.nth(1)).toHaveAttribute('data-skill', 'meas-len-convert');
  await expect(rows.nth(1)).toContainText('90% đúng');
  await expect(rows.nth(1)).toContainText('Bậc 4/5');
  await expect(page.locator('.progress-row[data-skill="wp-times-then-add"]')).toHaveCount(0);
  // The dialog still fits the viewport with the progress rows in it.
  const viewport = page.viewportSize() ?? { width: 1280, height: 720 };
  const dialogBox = await page.locator('#dialog').boundingBox();
  expect(dialogBox?.width).toBeLessThanOrEqual(viewport.width);
  // Back to a topic tab shows the stickers again.
  await tapOrClick(page, '.sticker-tabs [data-topic] >> nth=0', touch);
  await expect(page.locator('.sticker-grid')).toBeVisible();
  await waitDialogSettled(page);
  await page.locator('#close-dialog').dispatchEvent('click');
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});

test('progress tab reads in English in English mode', async ({ page }, testInfo) => {
  const touch = testInfo.project.name !== 'desktop-chromium';
  await page.goto('/');
  await page.evaluate(() =>
    localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
  );
  await play(page);
  await page.evaluate((s) => window.__game?.seedFactStats(s), SEED);
  await tapOrClick(page, '#sticker-book-button', touch);
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await tapOrClick(page, '[data-progress]', touch);
  await expect(page.locator('[data-progress]')).toHaveText('Progress');
  const row = page.locator('.progress-row[data-skill="add-sub-1000"]');
  await expect(row).toContainText('Addition and subtraction within 1000');
  await expect(row).toContainText('30% correct');
  await expect(row).toContainText('Step 2 of 5');
  await waitDialogSettled(page);
  await page.locator('#close-dialog').dispatchEvent('click');
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
});
