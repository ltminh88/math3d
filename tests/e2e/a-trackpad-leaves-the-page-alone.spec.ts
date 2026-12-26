// Two fingers spread on a laptop's trackpad enlarged the whole page over a question, and over the
// world, where the same fingers move the camera, nothing brought it back.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'a laptop');
});

const pageScale = (page: Page) => page.evaluate(() => window.visualViewport?.scale);

test('a pinch on the trackpad never enlarges the page, and two fingers still scroll', async ({
  page,
  context,
}) => {
  const cdp = await context.newCDPSession(page);
  const spread = (x: number, y: number) =>
    cdp.send('Input.synthesizePinchGesture', {
      x,
      y,
      scaleFactor: 2,
      relativeSpeed: 1600,
      gestureSourceType: 'mouse',
    });
  await startPlaying(page);
  await page.evaluate(() => window.__game?.openPracticeItem('num-order-1000', 1, 1));
  await expect(page.locator('#dialog .daily-steps')).toBeVisible();
  await spread(640, 300);
  expect(await pageScale(page), 'over a question').toBe(1);
  await spread(40, 300);
  expect(await pageScale(page), 'beside the box').toBe(1);
  await page.locator('#close-dialog').click();
  await spread(640, 300);
  expect(await pageScale(page), 'over the world').toBe(1);

  await page.setViewportSize({ width: 1000, height: 420 });
  await page.locator('#settings').click();
  const list = page.locator('#dialog-content');
  await expect(list).toBeVisible();
  await list.hover();
  await page.mouse.wheel(0, 200);
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(40);
});
