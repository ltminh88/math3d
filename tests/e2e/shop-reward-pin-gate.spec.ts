// A real reward cannot be bought until a parent PIN exists on the device: ask shows
// "Nhờ bố mẹ đặt mã PIN" with a button straight to the set-PIN keypad instead of the buy
// confirmation, and no E is spent. After the PIN is set the child is back on the reward
// card and buys as usual, with no PIN entry while buying.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const PIN = '0582';
const GIFT = 'reward-gift-20k';
const card = (page: Page) => page.locator(`[data-card="${GIFT}"]`);

async function startWithE(page: Page): Promise<void> {
  await page.addInitScript(
    (save) => {
      const key = 'aigame3d_multiplication_save';
      if (localStorage.getItem(key) === null) localStorage.setItem(key, save);
    },
    JSON.stringify({
      version: 1,
      xp: 30,
      coins: 1000,
      bridge: 0,
      questAccepted: false,
      questComplete: false,
      avatar: 'boy',
      table: 0,
      sound: false,
      music: false,
      combo: 0,
      questionStats: {},
      review: [],
      started: true,
    }),
  );
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.evaluate(() => window.__game?.seedProgress({ eCoins: 5000 }));
  await expect(page.locator('#ecoins')).toHaveText('5 000');
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.locator('#open-shop').click();
  await waitDialogSettled(page);
  await page.locator('#shop-tab-rewards').click();
}

async function typePin(page: Page, pin: string): Promise<void> {
  for (const digit of pin) await page.locator(`.pin-key[data-digit="${digit}"]`).click();
  await expect(page.locator('.pin-dot.filled')).toHaveCount(4);
  await page.locator('[data-action="pin-ok"]').click();
}

test('without a PIN, buying asks a parent to set one first, then the buy works', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startWithE(page);

  await card(page).locator('[data-action="ask"]').click();
  await expect(card(page)).toContainText('Nhờ bố mẹ đặt mã PIN');
  await expect(card(page).locator('[data-action="buy"]')).toHaveCount(0);
  await expect(page.locator('#ecoins')).toHaveText('5 000');

  // Cancelling returns to the plain card; asking again shows the same step.
  await card(page).locator('[data-action="cancel"]').click();
  await expect(card(page)).not.toContainText('Nhờ bố mẹ đặt mã PIN');
  await card(page).locator('[data-action="ask"]').click();
  await expect(card(page)).toContainText('Nhờ bố mẹ đặt mã PIN');

  await card(page).locator('[data-action="pin-set-for-buy"]').click();
  await expect(page.locator('#shop-pin-title')).toHaveText('Đặt mã PIN phụ huynh mới (4 số)');
  await typePin(page, PIN);
  await expect(page.locator('#shop-pin-title')).toHaveText('Nhập lại mã PIN mới');
  await typePin(page, PIN);

  // Back on the reward card, PIN saved, nothing bought yet.
  await expect(page.locator('#shop-status')).toContainText('Đã lưu mã PIN mới.');
  await expect(card(page).locator('[data-action="ask"]')).toHaveCount(1);
  await expect(page.locator('#ecoins')).toHaveText('5 000');

  // With a PIN the buy asks for no PIN entry.
  await card(page).locator('[data-action="ask"]').click();
  await expect(page.locator('.pin-screen')).toHaveCount(0);
  await card(page).locator('[data-action="buy"]').click();
  await expect(page.locator('.reward-parent-card')).toContainText('Một món quà 20 000đ');
  await expect(page.locator('#ecoins')).toHaveText('2 000');
  expect(errors).toEqual([]);
});
