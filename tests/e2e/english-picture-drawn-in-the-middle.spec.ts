// The picture an English question asks about stands over the middle of its answers. On an iPad it
// was drawn wider than its box and so to the right of the middle: what counts here is the picture
// as it is drawn, not the box around it.
import { test } from '@playwright/test';
import type { EnglishScriptSlot } from '../../src/english/english-types';
import { askInLevelPanel, enterLookLevel } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { presser } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'the test sets its own screens');
});

const ASKED: readonly (readonly [string, EnglishScriptSlot, number])[] = [
  ['a first letter', { skillId: 'en-letters-a-d', kind: 'letter-pick' }, 1],
  ['a word to spell', { skillId: 'en-lwb-spell', kind: 'order-words' }, 9],
];
const SCREENS = [
  [1180, 820],
  [834, 1194],
  [1024, 768],
  [768, 1024],
  [1366, 1024],
  [393, 659],
  [667, 375],
] as const;

for (const [name, slot, stage] of ASKED)
  test(`the picture of ${name} is drawn in the middle`, async ({ page }, info) => {
    await enterLookLevel(page, presser(info), 15);
    await askInLevelPanel(page, [slot], stage);
    const picture = page.locator('.english-prompt--picture .english-picture-emoji');
    await expect(picture).toBeVisible();
    for (const [width, height] of SCREENS) {
      await page.setViewportSize({ width, height });
      await expect
        .poll(
          () =>
            picture.evaluate((el) => {
              const drawn = document.createRange();
              drawn.selectNodeContents(el);
              const { left, right } = drawn.getBoundingClientRect();
              const line = (el.parentElement as Element).getBoundingClientRect();
              return Math.abs(left + right - line.left - line.right) / 2;
            }),
          { message: `${width}x${height}` },
        )
        .toBeLessThan(3);
    }
  });
