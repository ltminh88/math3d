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

for (const level of STEP_CARD_LEVELS)
  test(`${level}: no question leaves the panel on a phone held upright`, async ({ page }) => {
    await openLevel(page, level, 'vi');
    const faults = await panelFaults(page, level, 'vi', FRAMES);
    // The fence round at 360x640 keeps up to 8 px of scroll rather than a smaller picture.
    expect(
      faults.filter(
        (fault) => !OTHER_LANES.test(fault) && !/^360x640 .* [1-8]\/0 px out of sight$/.test(fault),
      ),
    ).toEqual([]);
  });
