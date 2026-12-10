// World map overlay: the region panel stands beside the map on wide and short-landscape screens
// (a phone turned sideways) and is a bottom sheet on the rest, so it never covers the map the
// canvas fits beside it; the close button stays clear of it. Boxes in CSS px.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

type Box = { x: number; y: number; width: number; height: number };
const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

async function openMap(page: Page, touch: boolean): Promise<void> {
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  if (touch) await page.locator('#play').tap();
  else await page.locator('#play').click();
  await page.evaluate(() =>
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: ['field', 'forest'] }),
  );
  await page.evaluate(() => window.__game?.teleportToGate('city'));
  if (touch) await page.locator('#open-map').tap();
  else await page.locator('#open-map').click();
  await expect(page.locator('#world-map')).toBeVisible();
  // The overlay pops in scaled up (map-in); measure the settled boxes.
  await page
    .locator('#world-map')
    .evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
}

async function expectPanelPlacement(page: Page): Promise<void> {
  const viewport = page.viewportSize();
  const panel = await page.locator('.map-panel').boundingBox();
  const close = await page.locator('#close-map').boundingBox();
  if (!viewport || !panel || !close) throw new Error('map boxes missing');
  const { width, height } = viewport;
  const side = width > 900 || (width >= 720 && width > height && height <= 480);
  if (side) {
    // The canvas fits the map into the width left of a 360 px column.
    expect(panel.x).toBeGreaterThanOrEqual(width - 360);
  } else {
    // A bottom sheet: the canvas fits the map above it.
    expect(panel.y).toBeGreaterThan(height / 2);
  }
  expect(panel.y + panel.height).toBeLessThanOrEqual(height);
  expect(overlaps(panel, close)).toBe(false);
}

test('the region panel sits where the map leaves room for it', async ({ page }, info) => {
  await openMap(page, info.project.use.hasTouch === true);
  await expectPanelPlacement(page);
});

test.describe('phone turned sideways', () => {
  test.use({ viewport: { width: 839, height: 412 } });

  test('the region panel stands beside the map, not over it', async ({ page }, info) => {
    await openMap(page, info.project.use.hasTouch === true);
    await expectPanelPlacement(page);
  });
});
