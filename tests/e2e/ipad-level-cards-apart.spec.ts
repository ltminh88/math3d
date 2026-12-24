// iPads: the leave button, zoom group, guide, progress card and question panel of a maths level
// never lie on top of each other when the level opens. The guide then shows its introduction, the
// longest text it has, and in English the leave button is half as long again.
import { test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage } from './level-states-sweep-drive';
import { STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

const LEVELS = ['field', 'forest', 'city', 'tower', ...STEP_CARD_LEVELS];
/** The last six are iPads with Safari's bars showing. */
const FRAMES = [
  { width: 1194, height: 834 },
  { width: 744, height: 1133 },
  { width: 1180, height: 820 },
  { width: 768, height: 1024 },
  { width: 1280, height: 720 },
  { width: 744, height: 1058 },
  { width: 768, height: 950 },
  { width: 1024, height: 694 },
  { width: 1133, height: 670 },
  { width: 1180, height: 746 },
  { width: 1194, height: 760 },
];

for (const lang of ['vi', 'en'])
  test(`no card of a level lies on another one on iPads (${lang})`, async ({ page }) => {
    await page.addInitScript(
      (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
      lang,
    );
    await startPlaying(page);
    await page.evaluate(
      (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
      LEVELS,
    );
    const wrong: string[] = [];
    for (const level of LEVELS) {
      await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
      await expect(page.locator(`.${level}-panel`)).toBeVisible();
      for (const frame of FRAMES) {
        await page.setViewportSize(frame);
        const { overlaps, sample } = await page.evaluate(measurePanelInPage, level);
        if (overlaps) wrong.push(`${level} ${frame.width}x${frame.height}: ${sample}`);
      }
      await page.locator('.level-leave').click();
      await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
    }
    expect(wrong).toEqual([]);
  });
