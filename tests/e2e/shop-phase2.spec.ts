// Shop Phase 2 (R208): the real-reward shelf buys with E only, shows the parent card
// on purchase, and refuses a second reward in the same calendar week. Cosmetics still
// buy with T, and the wallet line shows both coins. E is seeded through the test hook
// (the earning split itself is covered by unit tests at the recorder/batch/bonus layers).
import { type Page, test } from '@playwright/test';
import { formatNumber } from '../../src/numbers/numbers-format';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const legacySave = (coins: number) =>
  JSON.stringify({
    version: 1,
    xp: 30,
    coins,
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
  });

async function startWithCoins(page: Page, coins: number, eCoins: number): Promise<void> {
  await page.addInitScript((save) => {
    const key = 'aigame3d_multiplication_save';
    if (localStorage.getItem(key) === null) localStorage.setItem(key, save);
  }, legacySave(coins));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await expect(page.locator('#coins')).toHaveText(formatNumber(coins));
  if (eCoins > 0) {
    await page.evaluate((e) => window.__game?.seedProgress({ eCoins: e }), eCoins);
    await expect(page.locator('#ecoins')).toHaveText(formatNumber(eCoins));
  }
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

const card = (page: Page, id: string) => page.locator(`[data-card="${id}"]`);

async function openRewardsTab(page: Page): Promise<void> {
  await page.locator('#open-shop').click();
  await waitDialogSettled(page);
  await page.locator('#shop-tab-rewards').click();
}

test('a real reward buys with E, shows the parent card, and the week is used up', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startWithCoins(page, 1000, 5000);
  await openRewardsTab(page);

  await expect(page.locator('[data-card^="reward-"]')).toHaveCount(6);
  await expect(page.locator('#shop-wallet')).toContainText('1 000 xu T');
  await expect(page.locator('#shop-wallet')).toContainText('5 000 xu E');

  await card(page, 'reward-gift-20k').locator('[data-action="ask"]').click();
  // No parent PIN yet: a parent sets one (twice) before the buy, then ask again.
  await card(page, 'reward-gift-20k').locator('[data-action="pin-set-for-buy"]').click();
  for (let round = 0; round < 2; round++) {
    for (const digit of '0582') await page.locator(`.pin-key[data-digit="${digit}"]`).click();
    await page.locator('[data-action="pin-ok"]').click();
  }
  await card(page, 'reward-gift-20k').locator('[data-action="ask"]').click();
  await card(page, 'reward-gift-20k').locator('[data-action="buy"]').click();
  const parentCard = page.locator('.reward-parent-card');
  await expect(parentCard).toContainText('Cho bố mẹ xem nhé!');
  await expect(parentCard).toContainText('Một món quà 20 000đ');
  await expect(parentCard).toContainText(new Date().toLocaleDateString('vi-VN'));
  await expect(page.locator('#ecoins')).toHaveText('2 000');
  await expect(page.locator('#coins')).toHaveText('1 000');
  await expect(page.locator('.shop-reward-limit')).toContainText('Tuần sau mới đổi tiếp được');
  // No reward can be asked for any more this week.
  await expect(card(page, 'reward-mario-1h').locator('[data-action="ask"]')).toHaveCount(0);

  // The week survives a reload: the limit is still there and the snapshot keeps it.
  await page.reload();
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  const snap = await page.evaluate(() => window.__game?.snapshot());
  expect(typeof snap?.rewardWeekStart).toBe('number');
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await openRewardsTab(page);
  await expect(page.locator('.shop-reward-limit')).toContainText('Tuần sau mới đổi tiếp được');
  // R221.3: the parent card survives the reload — the stored week record says what was bought.
  await expect(page.locator('.reward-parent-card')).toContainText('Một món quà 20 000đ');
  await expect(page.locator('#ecoins')).toHaveText('2 000');
  expect(errors).toEqual([]);
});

test('a cosmetic still buys with T, and the rewards tab stays open without E', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startWithCoins(page, 1000, 0);
  await page.locator('#open-shop').click();
  await waitDialogSettled(page);

  await card(page, 'vlm-red-scarf').locator('[data-action="ask"]').click();
  await card(page, 'vlm-red-scarf').locator('[data-action="buy"]').click();
  await expect(card(page, 'vlm-red-scarf')).toHaveAttribute('data-state', 'owned');
  await expect(page.locator('#coins')).toHaveText('980'); // vlm-red-scarf costs 20, not 40
  await expect(page.locator('#ecoins')).toHaveText('0');

  await page.locator('#shop-tab-rewards').click();
  await expect(page.locator('[data-card^="reward-"]')).toHaveCount(6);
  await expect(page.locator('.shop-reward-limit')).toHaveCount(0);
  await expect(card(page, 'reward-gift-20k').locator('[data-action="ask"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});
