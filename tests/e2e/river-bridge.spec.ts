// m-6: tap-to-move across the finished bridge routes via the bridge mouths, and
// holding a key into the river shows VLM's bridge hint instead of standing still.
// Tap-only on tablet; the keyboard hint is desktop-only (no keys on a tablet).
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.describe.configure({ timeout: SLOW_TEST_MS });

const tapOrClick = async (page: Page, selector: string, touch: boolean): Promise<void> => {
  const locator = page.locator(selector);
  if (touch) await locator.tap();
  else await locator.click();
};

/** Drags the canvas horizontally: yaw -= dx * 0.006 (world-input). */
async function dragYaw(page: Page, dx: number): Promise<void> {
  const box = await page.locator('canvas').first().boundingBox();
  if (!box) throw new Error('no canvas');
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + dx, startY, { steps: 10 });
  await page.mouse.up();
}

async function play(page: Page, lang?: 'en'): Promise<void> {
  await page.goto('/');
  if (lang) {
    // Settings are read at boot, so set them before the (second) load.
    await page.evaluate(() =>
      localStorage.setItem('math3d.settings', JSON.stringify({ lang: 'en' })),
    );
    await page.goto('/');
  }
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));
  await page.evaluate(() => window.__game?.settleCamera());
}

/** A far-bank point the camera can see, after rotating it to face east. */
async function visibleFarBankPoint(page: Page): Promise<{ x: number; y: number }> {
  // Default yaw 0.57 looks south-west; facing east needs yaw -π/2 (drag +357 px).
  await dragYaw(page, 180);
  await dragYaw(page, 177);
  // Near first: distant ground points project near the horizon, under the top HUD.
  for (const [x, z] of [
    [12, 0],
    [13, 1],
    [14, 2],
    [16, 2],
    [18, 0],
    [20, 6],
  ] as const) {
    const point = await page.evaluate((p) => window.__game?.point(p.x, p.z), { x, z });
    if (point?.visible && point.y > 100) return point;
  }
  throw new Error('no far-bank point visible after rotating east');
}

async function tapFarBank(page: Page, touch: boolean): Promise<void> {
  const point = await visibleFarBankPoint(page);
  if (touch) await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
}

/**
 * Waits for the far-bank area name, then closes the quest-complete dialog if it
 * opened mid-crossing (it pauses the world and wipes the walk target, so the
 * player stops on the far bank — the area name already proves the crossing).
 */
async function waitForArrival(
  page: Page,
  touch: boolean,
  areaName: string,
  questTitle: string,
): Promise<void> {
  for (let guard = 0; guard < 180; guard++) {
    if ((await page.locator('#area-name').textContent()) === areaName) break;
    await page.waitForTimeout(500);
  }
  await expect(page.locator('#area-name')).toHaveText(areaName);
  await page.waitForTimeout(500);
  const dialog = page.locator('#dialog');
  if ((await dialog.getAttribute('open')) !== null) {
    await expect(page.locator('#dialog-title')).toHaveText(questTitle);
    await tapOrClick(page, '#keep-playing', touch);
    await expect(dialog).not.toHaveAttribute('open', '');
  }
}

test('tap-to-move crosses the finished bridge to the far bank', async ({ page }, testInfo) => {
  const touch = testInfo.project.name !== 'desktop-chromium';
  await play(page);
  await page.evaluate(() => window.__game?.teleport(2.5, 0.5));
  await page.evaluate(() => window.__game?.settleCamera());
  await tapFarBank(page, touch);
  await waitForArrival(page, touch, 'Khu Vườn Bên Sông', 'Bạn đã làm được rồi!');
});

test('tap-to-move crosses the finished bridge in English mode', async ({ page }, testInfo) => {
  const touch = testInfo.project.name !== 'desktop-chromium';
  await play(page, 'en');
  await page.evaluate(() => window.__game?.teleport(2.5, 0.5));
  await page.evaluate(() => window.__game?.settleCamera());
  await tapFarBank(page, touch);
  await waitForArrival(page, touch, 'Riverside Garden', 'You did it!');
});

test('holding east at the river shows VLM’s bridge hint', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'keys are a desktop input');
  await play(page);
  await page.evaluate(() => window.__game?.teleport(3.5, 6.2));
  await page.evaluate(() => window.__game?.settleCamera());
  // Face east (yaw 0) so holding D pushes straight into the river, not along it.
  await dragYaw(page, 95);
  await page.keyboard.down('d');
  try {
    await expect(page.locator('#toast')).toContainText('Cầu ở phía trước', {
      timeout: 60_000,
    });
  } finally {
    await page.keyboard.up('d');
  }
});

test('the river hint reads in English in English mode', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'keys are a desktop input');
  await play(page, 'en');
  await page.evaluate(() => window.__game?.teleport(3.5, 6.2));
  await page.evaluate(() => window.__game?.settleCamera());
  await dragYaw(page, 95);
  await page.keyboard.down('d');
  try {
    await expect(page.locator('#toast')).toContainText('The bridge is just ahead', {
      timeout: 60_000,
    });
  } finally {
    await page.keyboard.up('d');
  }
});
