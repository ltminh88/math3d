// Android tablets held sideways and the windows of laptops, the five levels that ask on a step card
// (garden, number fort, market, workshop, cave). Only iPads had the two-column panel, so on every
// wider screen the question stood in one narrow column: up to 445 px of it had to be scrolled to,
// and a hint pushed the answers away. Every question of these levels is asked here, with each hint,
// after a wrong answer and at each next step.
import { test } from '@playwright/test';
import { askEveryQuestion, openStepCardLevel, STEP_CARD_PANELS } from './ipad-answers-stay-measure';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });

const FRAMES: Record<string, readonly (readonly [number, number])[]> = {
  // A finger: a ten-inch Android tablet, whole and under Chrome's bars, and an eight-inch one.
  'tablet-landscape': [
    [1280, 800],
    [1280, 660],
    [1007, 601],
  ],
  // A mouse, so the line about the keys stands in the panel too: the commonest laptop under the
  // browser's bars, the same with its bookmarks, a larger one, and one that fills the screen.
  'desktop-chromium': [
    [1366, 650],
    [1366, 605],
    [1440, 789],
    [1440, 900],
  ],
};
test.beforeEach(({ page: _page }, info) => {
  test.skip(!(info.project.name in FRAMES), 'the frames of the other projects have specs already');
});

for (const level of STEP_CARD_PANELS)
  for (const lang of ['vi', 'en'])
    test(`${level}: the whole question fits a wide, low screen and its answers stand still (${lang})`, async ({
      page,
    }, info) => {
      await openStepCardLevel(page, lang, level);
      for (const frame of FRAMES[info.project.name] ?? []) {
        const { asked, faults } = await askEveryQuestion(page, level, frame);
        expect(asked, frame.join('x')).toBeGreaterThan(20);
        expect.soft(faults, frame.join('x')).toEqual([]);
      }
    });
