// Tiling questions on a phone: a board of 44 px squares was up to three screens high there, the
// question and the keys out of sight below it. The board is a picture that fits the screen, and
// still one a child can tap.
import { test } from '@playwright/test';
import { SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { layTilesOnAPhone } from './phone-tile-board-taps';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

for (const frame of [
  { width: 667, height: 375 },
  { width: 740, height: 360 },
  { width: 360, height: 640 },
  { width: 390, height: 844 },
])
  test(`two shapes to tile at ${frame.width}x${frame.height}: whole, in one scale, tile by tile`, async ({
    page,
  }) => {
    await page.setViewportSize(frame);
    await layTilesOnAPhone(page);
  });
