// The settings open over the English home too. "Về màn hình chính", "Đổi người chơi" and a new
// journey left that home standing on the start menu, whose buttons no finger could reach, and
// every level left later would have ended there instead of in the world.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs, type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'one touch project is enough');
});

/** Whether the village behind the page is drawn on every third frame only. */
const thinned = (page: Page) => page.evaluate(() => window.__parity?.behindPage);

const WAYS = {
  'back to the menu': (page, press) => press(page.locator('#return-menu')),
  'the same child picked again': async (page, press) => {
    await press(page.locator('#switch-player'));
    await press(page.locator('#profile-picker .profile-card', { hasText: GRADE3_NAME }));
    await expect(page.locator('#profile-picker')).toBeHidden();
  },
  'a new journey': async (page, press) => {
    await press(page.locator('#reset-progress'));
    await press(page.locator('#confirm-reset'));
  },
} satisfies Record<string, (page: Page, press: Press) => Promise<void>>;

for (const [way, take] of Object.entries(WAYS))
  test(`${way}: the English home gives way to the menu`, async ({ page }, info) => {
    const press = presser(info);
    await openAs(page, GRADE3_NAME);
    await press(page.locator('#play-english'));
    await expect(page.locator('#english-home')).toBeVisible();
    expect(await thinned(page)).toBe(true);

    await press(page.locator('#settings'));
    await waitDialogSettled(page);
    await take(page, press);
    await expect(page.locator('#welcome')).toBeVisible();
    await expect(page.locator('#english-home')).toBeHidden();
    expect(await thinned(page)).toBe(false);

    // A finger reaches the menu, and a level that is left ends in the world again.
    await press(page.locator('#play'));
    await expect(page.locator('body')).toHaveClass(/playing/);
    await page.evaluate(() => window.__game?.enterLevel('field'));
    await expect(page.locator('.field-panel')).toBeVisible();
    await press(page.locator('.level-leave'));
    await expect(page.locator('#hud')).toBeVisible();
    await expect(page.locator('#english-home')).toBeHidden();
  });
