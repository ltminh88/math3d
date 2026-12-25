// iPads, the five levels that ask on a step card (garden, number fort, market, workshop, cave). A hint
// used to open below the answers, so in a panel docked at the bottom, which grows upwards, it pushed
// them up by 40 to 100 px: a whole row of keys, under a finger that was about to tap again. A large
// iPad's panel hung from the top instead, and there every finished step pushed them down, by up to
// 170 px. Every question of these levels is asked here: with each hint, after a wrong answer and at
// each next step the answers are where they were, the picture keeps its size, the words are in sight
// and nothing in the panel has to be scrolled to.
import { test } from '@playwright/test';
import { askEveryQuestion, openStepCardLevel, STEP_CARD_PANELS } from './ipad-answers-stay-measure';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN', contextOptions: { reducedMotion: 'reduce' } });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

/** One of each arrangement: a panel at the right, at the right or across by the question, across the
    lowest screen, upright. */
const FRAMES = [
  [1194, 834],
  [1366, 950],
  [1180, 820],
  [1024, 661],
  [744, 1058],
  [820, 1180],
] as const;

for (const level of STEP_CARD_PANELS)
  for (const lang of ['vi', 'en'])
    test(`${level}: hints, remarks and next steps leave the answers where they are (${lang})`, async ({
      page,
    }) => {
      await openStepCardLevel(page, lang, level);
      for (const frame of FRAMES) {
        const { asked, faults } = await askEveryQuestion(page, level, frame);
        expect(asked, frame.join('x')).toBeGreaterThan(20);
        expect.soft(faults, frame.join('x')).toEqual([]);
      }
    });
