// The board of phone-tile-board-picture in Safari's engine, the one iPhones use: it finds the part
// of a drawing a finger hit in its own way, and works out heights in a grid in its own way too.
import { test } from '@playwright/test';
import { SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { layTilesOnAPhone } from './phone-tile-board-taps';

test.use({ locale: 'vi-VN', viewport: { width: 667, height: 375 } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.skip(({ browserName }) => browserName !== 'webkit', "Safari's engine only");

test('two shapes to tile on an iPhone held sideways: whole, in one scale, tile by tile', async ({
  page,
}) => {
  await layTilesOnAPhone(page);
});
