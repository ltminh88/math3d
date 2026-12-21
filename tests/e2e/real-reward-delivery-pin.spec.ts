// Real-reward delivery with the parent PIN, by touch on phones and tablets: a bought gift
// goes Chờ trao -> Đã trao -> Đã dùng xong, each step behind the device PIN (set twice before
// buying; the buy itself needs a PIN on the device first). A wrong PIN changes nothing; five lock the keypad for 60 s, also after a reload.
// "Quên mã PIN" (hold 3 s) resets it and leaves a line in both children's gift history.
// Named outside the shop-* pattern on purpose: it runs on all four projects, touch included.
import { type Page, test } from '@playwright/test';
import { expect, pickProfile, SLOW_TEST_MS, waitDialogSettled } from './legacy-live-save-fixtures';
import { GRADE1_NAME, GRADE3_NAME, openAs, type Press, presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const PIN = '0582';
const GIFT = 'reward-gift-20k';

async function playWithE(page: Page, press: Press): Promise<void> {
  await openAs(page, GRADE3_NAME);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ eCoins: 5000 }));
  await expect(page.locator('#ecoins')).toHaveText('5000');
}

async function openRewards(page: Page, press: Press, opener = '#open-shop'): Promise<void> {
  await press(page.locator(opener));
  await waitDialogSettled(page);
  await press(page.locator('#shop-tab-rewards'));
}

async function buyGift(page: Page, press: Press): Promise<void> {
  const card = page.locator(`[data-card="${GIFT}"]`);
  await press(card.locator('[data-action="ask"]'));
  // No parent PIN yet: a parent sets one (twice) before the buy, then ask again.
  await press(card.locator('[data-action="pin-set-for-buy"]'));
  await expect(title(page)).toHaveText('Đặt mã PIN phụ huynh mới (4 số)');
  await typePin(page, press, PIN);
  await expect(title(page)).toHaveText('Nhập lại mã PIN mới');
  await typePin(page, press, PIN);
  await press(card.locator('[data-action="ask"]'));
  await press(card.locator('[data-action="buy"]'));
  await expect(page.locator('.gifts-card .gift-row')).toHaveCount(1);
}

async function typePin(page: Page, press: Press, pin: string): Promise<void> {
  for (const digit of pin) await press(page.locator(`.pin-key[data-digit="${digit}"]`));
  await expect(page.locator('.pin-dot.filled')).toHaveCount(4);
  await press(page.locator('[data-action="pin-ok"]'));
}

const giftRow = (page: Page) => page.locator('.gifts-card .gift-row');
const status = (page: Page) => page.locator('#shop-status');
const title = (page: Page) => page.locator('#shop-pin-title');

async function reopenAfterReload(page: Page, press: Press): Promise<void> {
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-boot', 'ready', { timeout: 120_000 });
  if (await page.locator('#profile-picker').isVisible()) await pickProfile(page, GRADE3_NAME);
  await press(page.locator('#play'));
  await expect(page.locator('body')).toHaveClass(/playing/);
  await openRewards(page, press);
}

test('a gift goes to Đã trao then Đã dùng xong behind the PIN, and stays after a reload', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await playWithE(page, press);
  await openRewards(page, press);
  await buyGift(page, press);
  await expect(giftRow(page)).toHaveAttribute('data-status', 'pending');
  await expect(giftRow(page)).toContainText('Chờ trao');

  // First step: the PIN set before buying is entered to confirm the step.
  await press(giftRow(page).locator('[data-action="gift-advance"]'));
  await expect(title(page)).toHaveText('Nhập mã PIN phụ huynh');
  await typePin(page, press, PIN);
  await expect(status(page)).toContainText('Đã trao');
  await expect(giftRow(page)).toHaveAttribute('data-status', 'given');

  // A wrong PIN changes nothing.
  await press(giftRow(page).locator('[data-action="gift-advance"]'));
  await expect(title(page)).toHaveText('Nhập mã PIN phụ huynh');
  await typePin(page, press, '1111');
  await expect(status(page)).toHaveText('Sai mã PIN. Còn 4 lần thử.');
  await press(page.locator('[data-action="pin-cancel"]'));
  await expect(giftRow(page)).toHaveAttribute('data-status', 'given');

  await press(giftRow(page).locator('[data-action="gift-advance"]'));
  await typePin(page, press, PIN);
  await expect(status(page)).toContainText('Đã dùng xong');
  await expect(giftRow(page)).toHaveCount(0);
  await expect(page.locator('.gifts-card')).toContainText('Không có quà nào đang chờ.');

  const stored = await page.evaluate(() => ({
    pin: JSON.parse(localStorage.getItem('math3d.parentPin') ?? 'null'),
    settings: JSON.parse(localStorage.getItem('math3d.settings') ?? '{}'),
  }));
  expect(stored.pin.hash).toMatch(/^[0-9a-f]{8}$/);
  expect(stored.pin.salt).toMatch(/^[0-9a-f]{32}$/);
  expect(Object.values(stored.pin)).not.toContain(PIN);
  expect(stored.settings).not.toHaveProperty('parentPin');

  await reopenAfterReload(page, press);
  await expect(giftRow(page)).toHaveCount(0);
  await press(page.locator('[data-action="gift-history"]'));
  const row = page.locator('.gift-history .gift-row[data-gift]');
  await expect(row).toHaveCount(1);
  await expect(row).toHaveAttribute('data-status', 'used');
  await expect(row).toContainText('Dùng xong ngày');
  await expect(row.locator('button')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('five wrong PINs lock past a reload; forgot PIN resets it and both children see the trace', async ({
  page,
}, info) => {
  const press = presser(info);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // The 60 s lock must still hold after the reload; a slow CI runner can spend longer than
  // that between the fifth wrong PIN and the check, so Date.now stands still here. Timers stay
  // native: page.clock would fake them too, and on a timer-heavy page the fake clock runs far
  // behind real time, so the 3 s hold below would take minutes.
  await page.addInitScript(() => {
    const frozen = Date.parse('2026-12-05T10:00:00');
    Date.now = () => frozen;
  });
  await playWithE(page, press);
  await openRewards(page, press);
  await buyGift(page, press);
  await press(giftRow(page).locator('[data-action="gift-advance"]'));
  await typePin(page, press, PIN);
  await expect(giftRow(page)).toHaveAttribute('data-status', 'given');

  await press(giftRow(page).locator('[data-action="gift-advance"]'));
  for (let i = 0; i < 5; i++) await typePin(page, press, '1111');
  await expect(status(page)).toContainText('Thử lại sau');

  await reopenAfterReload(page, press);
  await press(giftRow(page).locator('[data-action="gift-advance"]'));
  await expect(status(page)).toContainText('Thử lại sau');
  await typePin(page, press, PIN);
  await expect(status(page)).toContainText('Thử lại sau');
  await press(page.locator('[data-action="pin-cancel"]'));
  await expect(giftRow(page)).toHaveAttribute('data-status', 'given');

  // Forgot PIN: a quick tap does nothing, a 3-second hold asks, "yes" resets (even locked).
  await press(giftRow(page).locator('[data-action="gift-advance"]'));
  const forgot = page.locator('[data-action="pin-forgot"]');
  await press(forgot);
  await expect(page.locator('.pin-forgot-confirm')).toHaveCount(0);
  await forgot.dispatchEvent('pointerdown');
  await expect(page.locator('.pin-forgot-confirm')).toBeVisible({ timeout: 10_000 });
  await press(page.locator('[data-action="pin-forgot-yes"]'));
  await expect(status(page)).toHaveText('Đã xoá mã PIN cũ. Mời đặt mã PIN mới.');
  await expect(title(page)).toHaveText('Đặt mã PIN phụ huynh mới (4 số)');
  await press(page.locator('[data-action="pin-cancel"]'));
  await press(page.locator('[data-action="gift-history"]'));
  await expect(page.locator('.gift-reset')).toContainText('Mã PIN đã được đặt lại lúc');

  // The younger child: none of her brother's gifts, the same device trace, no PIN set now.
  await press(page.locator('#close-dialog'));
  await press(page.locator('#settings'));
  await waitDialogSettled(page);
  await press(page.locator('#switch-player'));
  await pickProfile(page, GRADE1_NAME);
  await expect(page.locator('#english-home')).toBeVisible();
  await openRewards(page, press, '#english-home-shop');
  await expect(page.locator('.gifts-card')).toContainText('Không có quà nào đang chờ.');
  await press(page.locator('[data-action="gift-history"]'));
  await expect(page.locator('.gift-history .gift-row[data-gift]')).toHaveCount(0);
  await expect(page.locator('.gift-reset')).toHaveCount(1);
  await expect(page.locator('[data-action="pin-change"]')).toHaveText('Đặt mã PIN');
  expect(errors).toEqual([]);
});
