// English two-modes Phase 3: the Look region, its gate after the bridge, the map
// entry, and the level shell driving the shared English scene (8 rounds per run).
// The Look 1 content lands in Phase 4: until then the placeholder book has no words,
// so the run cannot start — the entry test below asserts the desired end state (the
// panel, then the empty done card) and goes red on the run's throw until the guard
// lands; the gate, map and home tests run green either way. Uses the test-build hooks
// `window.__game` and `window.__look`.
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

/** Enters Look through its gate (bridge already built) and waits for the panel. */
async function enterLook(page: Page, touch: boolean): Promise<void> {
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.teleportToGate('look'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Đảo Look');
  const interact = page.locator('#interact');
  if (touch) await interact.tap();
  else await interact.click();
  await expect(page.locator('.look-panel')).toBeVisible();
  await expect(page.locator('.look-panel')).toContainText('Chặng 1/8 · Starter');
  expect(await page.evaluate(() => window.__game?.levelRunning())).toBe(true);
}

test('look gate stays locked until the bridge, then opens (8 stages)', async ({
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

  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  expect(await page.evaluate(() => window.__game?.gateStatus('look'))).toBe('open');
  await expect(page.locator('#gate-look-label small')).toHaveText('Cổng đã mở · Chặng 1/8');
  await expect(page.locator('#gate-look-label small')).not.toHaveText('Sắp ra mắt');
  await page.evaluate(() => window.__game?.teleportToGate('look'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Đảo Look');
  expect(errors).toEqual([]);
});

test('entering Look shows the panel and the empty done card; "Về cổng" leaves the gate open', async ({
  page,
}, testInfo) => {
  const tap = !!testInfo.project.use.hasTouch;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await startPlaying(page);
  await enterLook(page, tap);
  // RED gate (Phase 3): the placeholder book has no words, so the run throws
  // `generateItem: no sentence bank for en-look-starter-*` on its first round and the
  // done card never shows. Fail here, with that error, until the empty-run guard lands.
  await page.waitForTimeout(2000);
  expect(errors).toEqual([]);
  // The run resolves at once with no rounds: the celebration shows the empty line.
  await expect(page.locator('.look-done')).toBeVisible();
  await expect(page.locator('.look-done')).toContainText(
    'Bài tập tiếng Anh đang được chuẩn bị, bạn quay lại sau nhé!',
  );
  await expect
    .poll(() => page.evaluate(() => window.__look?.state()))
    .toMatchObject({ stage: 1, total: 8, done: true, roundsPlayed: 0, correctCount: 0 });
  const back = page.locator('.look-back');
  if (tap) await back.tap();
  else await back.click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
  expect(await page.evaluate(() => window.__game?.gateStatus('look'))).toBe('open');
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
