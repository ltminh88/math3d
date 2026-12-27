// Balances of four digits or more are written in groups of three, as in the
// textbook ("99 999", never "99999"): HUD coins, E coins and XP, the shop
// wallet and prices, and the settings summary, in Vietnamese and in English.
// Numbers below 1 000 keep every character they had.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS * 2 });

const NBSP = '\u202F';
const COINS = `99${NBSP}999`;
const ECOINS = `88${NBSP}888`;
const XP = `250${NBSP}000`;

const legacySave = (coins: number, xp: number) =>
  JSON.stringify({
    version: 1,
    xp,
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

async function bootRich(page: Page, lang: 'vi' | 'en'): Promise<void> {
  await page.addInitScript(
    ({ language, save }) => {
      if (!localStorage.getItem('math3d.settings'))
        localStorage.setItem('math3d.settings', JSON.stringify({ lang: language }));
      const key = 'aigame3d_multiplication_save';
      if (localStorage.getItem(key) === null) localStorage.setItem(key, save);
    },
    { language: lang, save: legacySave(99999, 250000) },
  );
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.evaluate(() => window.__game?.seedProgress({ eCoins: 88888 }));
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

test('big balances group by three in Vietnamese', async ({ page }) => {
  await bootRich(page, 'vi');
  await expect(page.locator('#coins')).toHaveText(COINS);
  await expect(page.locator('#ecoins')).toHaveText(ECOINS);
  await expect(page.locator('#xp-text')).toContainText(`${XP} XP`);

  await page.locator('#open-shop').click();
  await waitDialogSettled(page);
  await expect(page.locator('#shop-wallet')).toContainText(`${COINS} xu T`);
  await expect(page.locator('#shop-wallet')).toContainText(`${ECOINS} xu E`);
  // The dearest price on this shelf is 1 000, grouped the same way.
  await expect(page.locator('#shop-items')).toContainText(`1${NBSP}000 xu`);
  await page.locator('#close-dialog').click();

  await page.locator('#settings').click();
  await waitDialogSettled(page);
  await expect(page.locator('.progress-summary')).toContainText(XP);
});

test('big balances group by three in English', async ({ page }) => {
  await bootRich(page, 'en');
  await expect(page.locator('#coins')).toHaveText(COINS);
  await expect(page.locator('#ecoins')).toHaveText(ECOINS);
  await expect(page.locator('#xp-text')).toContainText(`${XP} XP`);

  await page.locator('#open-shop').click();
  await waitDialogSettled(page);
  await expect(page.locator('#shop-wallet')).toContainText(`${COINS} T coins`);
  await expect(page.locator('#shop-wallet')).toContainText(`${ECOINS} E coins`);
  await expect(page.locator('#shop-items')).toContainText(`1${NBSP}000 coins`);
  await page.locator('#close-dialog').click();

  await page.locator('#settings').click();
  await waitDialogSettled(page);
  await expect(page.locator('.progress-summary')).toContainText(XP);
});

test('balances below a thousand keep every character', async ({ page }) => {
  await page.addInitScript(
    (save) => {
      const key = 'aigame3d_multiplication_save';
      if (localStorage.getItem(key) === null) localStorage.setItem(key, save);
    },
    legacySave(999, 30),
  );
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await page.evaluate(() => window.__game?.seedProgress({ eCoins: 5 }));
  await page.locator('#play').click();
  await expect(page.locator('#coins')).toHaveText('999');
  await expect(page.locator('#ecoins')).toHaveText('5');
});
