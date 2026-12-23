// On a low phone held upright the panels give up what says nothing new. What a child is told to use
// has to stay in sight all the same: the stake and the basket of the field, which only its tip
// names, and the number house the guide of the tower speaks of.
import { type Locator, test } from '@playwright/test';
import { openFamilyWithTen } from './fact-family-round';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

/** Small phones, the first and the third with Safari's bars showing. */
const FRAMES = [
  { width: 375, height: 553 },
  { width: 360, height: 640 },
  { width: 393, height: 659 },
  { width: 375, height: 667 },
];

async function staysInSight(part: Locator): Promise<void> {
  for (const frame of FRAMES) {
    await part.page().setViewportSize(frame);
    await expect(part, `${frame.width}x${frame.height}`).toBeInViewport({ ratio: 1 });
  }
}

test('the tip of the field tells of the stake and the basket while a plot is planted', async ({
  page,
}) => {
  await startPlaying(page);
  await page.evaluate(() => {
    window.__game?.seedProgress({ bridgeComplete: true, completedLevels: [] });
    window.__game?.enterLevel('field' as never);
  });
  await expect.poll(() => page.evaluate(() => window.__field?.state().phase)).toBe('planting');
  const tip = page.locator('.field-tip');
  await expect(tip).toContainText('chạm cọc gỗ');
  await expect(tip).toContainText('kéo giỏ cây');
  await staysInSight(tip);
});

test('the three numbers of the house are there when the guide of the tower speaks of them', async ({
  page,
}) => {
  await openFamilyWithTen(page, 'tower');
  await expect(page.locator('.tower-guide')).toContainText('nhà');
  const numbers = page.locator('.tower-house b');
  await expect(numbers).toHaveCount(3);
  for (const number of await numbers.all()) await staysInSight(number);
});
