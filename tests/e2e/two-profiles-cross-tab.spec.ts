// Two child profiles across tabs: a tab keeps the rules of the child it holds while another tab
// switches children; once its child is replaced (reset in the other tab) and it follows the
// younger child, it lands on her English home — never inside an active 3D world.
// Two full boots in one test: on the CI tablet-landscape worker the second tab's boot alone
// takes ~110 s while the first tab's world keeps drawing (CI run 47198212310 traces), so the
// whole test needs more than one SLOW_TEST_MS. Each tab is brought to the front before it is
// driven, and the other tab is closed once its writes are saved (they live in IndexedDB).
import { type Page, test } from '@playwright/test';
import { expect, pickProfile, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE1_NAME, GRADE3_NAME, openAs, type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

async function openSettings(page: Page, press: Press): Promise<void> {
  await press(page.locator('#settings'));
  await waitDialogSettled(page);
}

async function switchTo(page: Page, press: Press, name: string): Promise<void> {
  await openSettings(page, press);
  await press(page.locator('#switch-player'));
  await pickProfile(page, name);
}

async function backToMenuThenPlay(page: Page, press: Press): Promise<void> {
  await openSettings(page, press);
  await press(page.locator('#return-menu'));
  await expect(page.locator('#welcome')).toBeVisible();
  await press(page.locator('#play'));
}

test('a tab follows its own child; a replaced child lands the tab on the right screen', async ({
  page,
  context,
}, info) => {
  const press = presser(info);
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);

  const other = await context.newPage();
  await openAs(other, GRADE1_NAME);
  await expect(other.locator('#english-home')).toBeVisible();

  // The other tab made the younger child active; this tab still holds the older one.
  await page.bringToFront();
  await backToMenuThenPlay(page, press);
  await expect(page.locator('body')).toHaveClass(/playing/);
  await expect(page.locator('#english-home')).toHaveCount(0);
  await expect(page.locator('#player-name')).toHaveText(GRADE3_NAME);

  // The other tab replaces the older child (reset), then makes the younger one active.
  await other.bringToFront();
  await switchTo(other, press, GRADE3_NAME);
  await openSettings(other, press);
  await press(other.locator('#reset-progress'));
  await waitDialogSettled(other);
  await press(other.locator('#confirm-reset'));
  await expect(other.locator('#welcome')).toBeVisible();
  await switchTo(other, press, GRADE1_NAME);
  await expect(other.locator('#english-home')).toBeVisible();
  expect(await other.evaluate(() => window.__game?.snapshot()?.profile.learner)).toBe('grade1');
  await other.close();

  // This tab's next write is refused and it follows the active child: the younger one.
  await page.bringToFront();
  await backToMenuThenPlay(page, press);
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('body')).not.toHaveClass(/playing/);
  await expect(page.locator('#hud')).toBeHidden();
  expect(await page.evaluate(() => window.__game?.snapshot()?.profile.learner)).toBe('grade1');
});
