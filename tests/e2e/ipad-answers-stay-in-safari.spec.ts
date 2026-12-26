// The children play on iPads, and Safari shares the height of a panel out in a way of its own. So the
// five levels that ask on a step card are asked in its engine too: a hint, a remark and the next step
// leave the answers where they are, see ipad-answers-stay-where-they-are.spec.ts.
import { test } from '@playwright/test';
import { askEveryQuestion, openStepCardLevel, STEP_CARD_PANELS } from './ipad-answers-stay-measure';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.skip(({ browserName }) => browserName !== 'webkit', "Safari's engine only");

/** From the home screen, under Safari's bars, and upright. */
const FRAMES = [
  [1194, 834],
  [1180, 820],
  [1024, 694],
  [820, 1180],
] as const;

for (const level of STEP_CARD_PANELS)
  test(`${level}: hints, remarks and next steps leave the answers where they are`, async ({
    page,
  }) => {
    await openStepCardLevel(page, 'vi', level);
    for (const frame of FRAMES) {
      const { asked, faults } = await askEveryQuestion(page, level, frame);
      expect(asked, frame.join('x')).toBeGreaterThan(20);
      expect.soft(faults, frame.join('x')).toEqual([]);
    }
  });
