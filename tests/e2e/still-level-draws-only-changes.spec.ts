// A maths level standing still is not drawn again: two seconds pass with no new frame
// on the glass. Answering, zooming, turning the window and coming back from another
// app each owe the child a fresh picture, and each draws again.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS, waitForStoreBoot } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'one window, turned by hand');
});

/** Frames the renderer has drawn since the game started. */
const framesDrawn = (page: Page): Promise<number> =>
  page.evaluate(() => window.__parity?.renderer.info.render.frame ?? -1);

/** Waits until the scene has settled: no new frame for two seconds. */
async function settled(page: Page): Promise<number> {
  let last = await framesDrawn(page);
  for (let quiet = 0; quiet < 20; ) {
    await page.waitForTimeout(100);
    const now = await framesDrawn(page);
    quiet = now === last ? quiet + 1 : 0;
    last = now;
  }
  return last;
}

test('a still garden draws nothing for two seconds, and draws on every change', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1194, height: 834 });
  await page.goto('/');
  await waitForStoreBoot(page);
  await page.waitForFunction(() => '__game' in window);
  await page.locator('#play').click();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower'],
    }),
  );
  await page.evaluate(() => window.__game?.teleportToGate('garden'));
  await expect(page.locator('#interact')).toContainText('Vào Cổng Khu Vườn Quy Luật');
  await page.keyboard.press('e');
  await expect(page.locator('.garden-panel')).toBeVisible();
  await expect(page.locator('.garden-card .kit-step')).toBeVisible();

  const still = await settled(page);
  await page.waitForTimeout(2000);
  expect(await framesDrawn(page), 'no frame drawn while still').toBe(still);

  // Answering moves the garden: it draws again.
  const state = await page.evaluate(() => window.__garden?.state());
  if (!state) throw new Error('no garden state');
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  if (state.step === 'number') {
    await page.keyboard.type(String(state.expected));
    await page.keyboard.press('Enter');
  } else {
    await page.keyboard.press(String(state.choices.indexOf(String(state.expected)) + 1));
  }
  await expect
    .poll(() => framesDrawn(page), { message: 'answering draws again' })
    .toBeGreaterThan(still);
  const afterAnswer = await settled(page);

  // Zooming moves the camera: it draws again.
  await page.locator('.level-zoom__in').click();
  await expect
    .poll(() => framesDrawn(page), { message: 'zooming draws again' })
    .toBeGreaterThan(afterAnswer);
  const afterZoom = await settled(page);

  // Turning the window resizes the canvas: it draws again.
  await page.setViewportSize({ width: 834, height: 1194 });
  await expect
    .poll(() => framesDrawn(page), { message: 'turning draws again' })
    .toBeGreaterThan(afterZoom);
  const afterTurn = await settled(page);

  // Coming back from another app may have lost the canvas picture: it draws again.
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect
    .poll(() => framesDrawn(page), { message: 'returning draws again' })
    .toBeGreaterThan(afterTurn);
});
