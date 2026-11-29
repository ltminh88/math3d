// English two-modes Phase 3: the Look region, its gate after the bridge, the map
// entry, and the level shell driving the shared English scene (8 rounds per run).
// Phase 4 fills the Look 1 book with words, so the gate opens by itself once
// the bridge is built and the run plays real rounds (no empty-run guard).
// Uses the test-build hooks `window.__game` and `window.__look`.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const LOCKED_BRIDGE = 'Hãy giúp VLM xây xong cây cầu, rồi đi qua cầu để mở cổng này nhé!';

async function startPlaying(page: Page): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
}

/** Walks up to the gate and uses it: tap on touch screens, the E key with a keyboard. */
async function useGate(page: Page, touch: boolean): Promise<void> {
  await page.evaluate(() => window.__game?.teleportToGate('look'));
  const button = page.locator('#interact');
  await expect(button).toContainText('Cổng Đảo Look');
  // Arriving in a region shows its welcome toast; let it land before the gate's toast.
  await expect(page.locator('#area-name')).toHaveText('Đảo Look');
  if (touch) await button.tap();
  else await page.keyboard.press('e');
}

/**
 * Enters Look through the test hook (the map path, which skips the gate check),
 * to start the run directly without walking to the gate.
 */
async function enterLookViaHook(page: Page): Promise<void> {
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.enterLevel('look'));
  await expect(page.locator('.look-panel')).toBeVisible();
  await expect(page.locator('.look-panel')).toContainText('Chặng 1/8 · Starter');
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(true);
}

test('look gate stays locked until the bridge, then opens (book has words)', async ({
  page,
}, testInfo) => {
  const touch = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  expect(await page.evaluate(() => window.__game?.gateStatus('look'))).toBe('locked');
  await useGate(page, touch);
  await expect(page.locator('#interact')).toContainText('Cổng Đảo Look 🔒 · Đi qua cầu để mở');
  await expect(page.locator('#toast')).toHaveText(LOCKED_BRIDGE);

  // The bridge is built and the Look book has words (Phase 4): the gate opens
  // by itself, and using it enters the level instead of showing a toast.
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  expect(await page.evaluate(() => window.__game?.gateStatus('look'))).toBe('open');
  await expect(page.locator('#gate-look-label small')).toHaveText('Cổng đã mở · Chặng 1/8');
  await page.evaluate(() => window.__game?.teleportToGate('look'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Đảo Look');
  await useGate(page, touch);
  await expect(page.locator('.look-panel')).toBeVisible();
  await expect(page.locator('.look-panel')).toContainText('Chặng 1/8 · Starter');
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(true);
  expect(errors).toEqual([]);
});

test('entering Look shows the panel and a real first round (no empty done card)', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await enterLookViaHook(page);
  // The book has words, so the run plays real rounds: no empty done card, the
  // run is in progress at stage 1, and the first round's widgets are mounted.
  await page.waitForTimeout(2000);
  expect(errors).toEqual([]);
  await expect(page.locator('.look-done')).toHaveCount(0);
  await expect(page.locator('.english-run')).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.__look?.state()))
    .toMatchObject({ stage: 1, total: 8, done: false, roundsPlayed: 0, correctCount: 0 });
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(true);
  expect(errors).toEqual([]);
});

test('the area badge and the world map know Look', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.teleport(-12, -32));
  await expect(page.locator('#area-name')).toHaveText('Đảo Look');

  await page.locator('#open-map').click();
  await expect(page.locator('#world-map')).toBeVisible();
  await expect(page.locator('[data-region]')).toHaveCount(13);
  await page.locator('[data-region="look"]').click();
  await expect(page.locator('#map-detail strong')).toHaveText('🗼 Đảo Look');
  await expect(page.locator('#map-detail .map-gate')).toHaveText(
    'Cổng màn chơi: Cổng đã mở · Chặng 1/8',
  );
  expect(errors).toEqual([]);
});

test('the English-mode home lists CEC only, never Look', async ({ page }, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await expect(page.locator('#welcome')).toBeVisible();
  if (tap) await page.locator('#play-english').tap();
  else await page.locator('#play-english').click();
  await expect(page.locator('#english-home')).toBeVisible();
  await expect(page.locator('.english-home-card')).toHaveCount(8);
  await expect(page.locator('#english-home')).not.toContainText('Look');
  expect(errors).toEqual([]);
});
