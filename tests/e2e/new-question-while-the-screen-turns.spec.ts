// A slow tablet tells the page some moments late that it was turned. The question that had come up
// meanwhile was scrolled down to its number keys, as the one before the turn should have been, and
// its heading was gone.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'the frame is set by the test itself');
});

test('a question that comes up while the screen turns starts at its top', async ({ page }) => {
  await openAs(page, GRADE3_NAME);
  await page.locator('#play').tap();
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() =>
    window.__game?.seedProgress({
      bridgeComplete: true,
      completedLevels: ['field', 'forest', 'city', 'tower', 'garden', 'valley'],
    }),
  );
  // So low that the workshop's ruler question is higher than its panel.
  await page.setViewportSize({ width: 1150, height: 500 });
  expect(await page.evaluate(() => window.__game?.enterLevel('workshop'))).toBe('entered');
  await expect(page.locator('.workshop-panel button').first()).toBeVisible();
  const scrolled = await page.evaluate(async () => {
    const panel = document.querySelector('.workshop-panel') as HTMLElement;
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    const turned = () => window.dispatchEvent(new Event('resize'));
    window.__levelSweep?.present('meas-ruler-read', 1, 1);
    const hidden = panel.scrollHeight - panel.clientHeight;
    turned();
    const byTheTurnBefore = panel.scrollTop;
    await frame();
    await frame();
    turned();
    return { hidden, byTheTurnBefore, byATurnNow: panel.scrollTop };
  });
  expect(scrolled.hidden).toBeGreaterThan(40);
  expect(scrolled.byTheTurnBefore).toBe(0);
  // Its keys are brought into sight when the tablet is turned under the question.
  expect(scrolled.byATurnNow).toBeGreaterThan(0);
});
