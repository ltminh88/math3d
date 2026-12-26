// A gift bought before a parent PIN existed on the device (or left pending after
// "Quên mã PIN" removed the PIN) still waits as Chờ trao with no PIN set. Its first
// delivery step must offer setting a new PIN twice, then run the step to Đã trao.
// Named outside the shop-* pattern on purpose: it runs on all four projects, touch included.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs, type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const PIN = '0582';
const GIFT = 'reward-gift-20k';

const giftRow = (page: Page) => page.locator('.gifts-card .gift-row');
const status = (page: Page) => page.locator('#shop-status');
const title = (page: Page) => page.locator('#shop-pin-title');

async function typePin(page: Page, press: Press, pin: string): Promise<void> {
  for (const digit of pin) await press(page.locator(`.pin-key[data-digit="${digit}"]`));
  await expect(page.locator('.pin-dot.filled')).toHaveCount(4);
  await press(page.locator('[data-action="pin-ok"]'));
}

test('a pending gift with no PIN on the device sets one twice, then goes to Đã trao', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ eCoins: 5000 }));
  await expect(page.locator('#ecoins')).toHaveText('5 000');
  await press(page.locator('#open-shop'));
  await waitDialogSettled(page);
  await press(page.locator('#shop-tab-rewards'));

  // Buy the gift: a parent sets the PIN before the buy, as the shop now asks.
  const card = page.locator(`[data-card="${GIFT}"]`);
  await press(card.locator('[data-action="ask"]'));
  await press(card.locator('[data-action="pin-set-for-buy"]'));
  await typePin(page, press, PIN);
  await typePin(page, press, PIN);
  await press(card.locator('[data-action="ask"]'));
  await press(card.locator('[data-action="buy"]'));
  await expect(giftRow(page)).toHaveCount(1);
  await expect(giftRow(page)).toHaveAttribute('data-status', 'pending');
  await expect(giftRow(page)).toContainText('Chờ trao');

  // "Quên mã PIN" (hold 3 s) removes the PIN and leaves the gift pending: the same
  // state as a gift bought before a PIN was ever set on this device.
  await press(giftRow(page).locator('[data-action="gift-advance"]'));
  await expect(title(page)).toHaveText('Nhập mã PIN phụ huynh');
  const forgot = page.locator('[data-action="pin-forgot"]');
  await forgot.dispatchEvent('pointerdown');
  await expect(page.locator('.pin-forgot-confirm')).toBeVisible({ timeout: 10_000 });
  await press(page.locator('[data-action="pin-forgot-yes"]'));
  await expect(status(page)).toHaveText('Đã xoá mã PIN cũ. Mời đặt mã PIN mới.');
  await press(page.locator('[data-action="pin-cancel"]'));
  await expect(giftRow(page)).toHaveAttribute('data-status', 'pending');
  await expect(giftRow(page)).toContainText('Chờ trao');
  const storedPin = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('math3d.parentPin') ?? 'null'),
  );
  expect(storedPin?.hash).toBeUndefined();

  // First delivery step with no PIN: set a new one twice, then the step runs.
  await press(giftRow(page).locator('[data-action="gift-advance"]'));
  await expect(title(page)).toHaveText('Đặt mã PIN phụ huynh mới (4 số)');
  await typePin(page, press, PIN);
  await expect(title(page)).toHaveText('Nhập lại mã PIN mới');
  await typePin(page, press, PIN);
  await expect(status(page)).toContainText('Đã trao');
  await expect(giftRow(page)).toHaveAttribute('data-status', 'given');
  expect(errors).toEqual([]);
});
