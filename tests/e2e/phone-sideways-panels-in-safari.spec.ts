// The questions of phone-sideways-panels-fit in Safari's engine, the one iPhones use. It works out
// some heights in a grid in another way than Chrome: a fence was drawn 26 px higher than the row it
// stands in, over the title and off the button under it, while every other spec saw it in place.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel, panelFaults, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.skip(({ browserName }) => browserName !== 'webkit', "Safari's engine only");

/** The page fills the smallest and the usual iPhone, and Safari shows its bars on both. In the
 *  fullest states, a hint and a remark open, a line or two may stand below the edge. */
const FRAMES = [
  { width: 667, height: 375, room: 28 },
  { width: 844, height: 390 },
  { width: 667, height: 331, room: 28 },
  { width: 844, height: 340, room: 12 },
];

for (const level of STEP_CARD_LEVELS)
  test(`${level}: no question leaves the panel on an iPhone held sideways`, async ({ page }) => {
    await openLevel(page, level, 'vi');
    expect(await panelFaults(page, level, 'vi', FRAMES)).toEqual([]);
  });
