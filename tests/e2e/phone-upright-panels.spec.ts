// Phones held upright: every question of the six levels that ask through a step card fits its
// panel in every state a child meets it in, with nothing on top of anything else and a picture
// large enough to read. Tile boards and column sums belong to other lanes and are left out.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { openLevel, panelFaults, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'one touch project is enough');
});

const FRAMES = [
  { width: 360, height: 640 },
  { width: 375, height: 667 },
  { width: 393, height: 659 },
  { width: 414, height: 720 },
];

const OTHER_LANES =
  / (meas-area-count|meas-area-equal|add-sub-column|add-[45]digit|sub-[45]digit) t| meas-area-(square|rect) t1 /;

/** The fence round on the smallest phone: with two hints open it scrolls by up to a line, one line
 *  more on Linux, rather than getting a smaller picture. */
const FENCE_ON_SMALLEST =
  /^360x640 meas-perimeter-rect \S+ \S+ hint2-\S+: (1?[0-9]|2[0-4])\/0 px out of sight$/;

for (const level of STEP_CARD_LEVELS)
  test(`${level}: no question leaves the panel on a phone held upright`, async ({ page }) => {
    await openLevel(page, level, 'vi');
    const faults = await panelFaults(page, level, 'vi', FRAMES);
    expect(
      faults.filter((fault) => !OTHER_LANES.test(fault) && !FENCE_ON_SMALLEST.test(fault)),
    ).toEqual([]);
  });
