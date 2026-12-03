// Two child profiles, phase 3: the grade-1 child opens straight on the CEC English home and no
// way back to the menu, the world, LOOK or a math level reaches past it; the grade-3 child
// still gets the welcome menu with both modes.
import { test } from '@playwright/test';
import { expect, pickProfile, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import {
  expectEnglishHomeOnly,
  GRADE1_NAME,
  GRADE3_NAME,
  openAs,
  presser,
} from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

test('grade 1 opens on the CEC English home and cannot reach LOOK or math', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openAs(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  await expect(page.locator('.english-home-card[data-stage="1"]')).toBeVisible();
  await expect(page.locator('.english-home-locked-note')).toContainText('tiếng Anh');
  await expect(page.locator('.english-home-hello')).toHaveText(`Chào ${GRADE1_NAME}!`);

  for (const levelId of ['look', 'field', 'forest']) {
    expect(await page.evaluate((id) => window.__game?.enterLevel(id), levelId)).toBe('failed');
    expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  }
  await expect(page.locator('#toast')).toContainText('tiếng Anh');

  await press(page.locator('#settings'));
  await waitDialogSettled(page);
  await press(page.locator('#return-menu'));
  await expectEnglishHomeOnly(page);

  await press(page.locator('#english-home-shop'));
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await expect(page.locator('#dialog')).toContainText('Cửa hàng của làng');
  await press(page.locator('#close-dialog'));
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
  await expectEnglishHomeOnly(page);

  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.boot === 'ready', null, {
    timeout: 120_000,
  });
  await pickProfile(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  expect(errors).toEqual([]);
});

test('grade 3 keeps the menu, both modes and every level', async ({ page }, info) => {
  const press = presser(info);
  await openAs(page, GRADE3_NAME);
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('#play')).toBeVisible();
  await expect(page.locator('#play-english')).toBeVisible();
  await press(page.locator('#play-english'));
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('#english-home-menu')).toBeVisible();
  await expect(page.locator('.english-home-hello')).toHaveText(`Chào ${GRADE3_NAME}!`);
  await expect(page.locator('.english-home-locked-note')).toHaveCount(0);
  await expect(page.locator('#english-home-shop')).toHaveCount(0);
  await press(page.locator('#english-home-menu'));
  await expect(page.locator('#welcome')).toBeVisible();
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await expect(page.locator('#player-name')).toHaveText(GRADE3_NAME);
  expect(await page.evaluate(() => window.__game?.enterLevel('field'))).toBe('entered');
});

test('switching children moves between the world and the English home', async ({ page }, info) => {
  const press = presser(info);
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);

  await press(page.locator('#settings'));
  await waitDialogSettled(page);
  await press(page.locator('#switch-player'));
  await pickProfile(page, GRADE1_NAME);
  await expectEnglishHomeOnly(page);
  await expect(page.locator('body')).not.toHaveClass(/playing/);

  await press(page.locator('#settings'));
  await waitDialogSettled(page);
  await press(page.locator('#switch-player'));
  await pickProfile(page, GRADE3_NAME);
  await expect(page.locator('#english-home')).toBeHidden();
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('#play')).toBeVisible();
});
