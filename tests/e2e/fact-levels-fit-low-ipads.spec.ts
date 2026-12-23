// The forest, the tower and the city on iPads held sideways while Safari shows its bars: the
// panel lies along the bottom there. Nothing in it has to be scrolled for, in every round of all
// six stages and every state of a round, and the scene keeps a strip of the screen that a child
// can count and tap in. A solved round needs no keys, so they make room for it.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import type { SweepMeasure } from './level-states-sweep-drive';
import { walkPlainLevel } from './level-states-sweep-plain';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

/** An iPad mini and an older iPad. */
const FRAMES: Array<[number, number]> = [
  [1133, 670],
  [1024, 694],
];

/** Serialized into the page, so it stands on its own. `pic` is the height of the strip of the
 *  scene between the guide and the panel. */
function measureRoomInPage(level: string): SweepMeasure {
  const panel = document.querySelector(`.${level}-panel`) as HTMLElement;
  const box = panel.getBoundingClientRect();
  const guide = document.querySelector(`.${level}-guide`)?.getBoundingClientRect();
  const shown = (selector: string) =>
    [...panel.querySelectorAll<HTMLElement>(selector)].filter(
      (e) => e.getBoundingClientRect().height > 0,
    );
  const faults: string[] = [];
  if (box.height && panel.scrollHeight - panel.clientHeight > 1)
    faults.push(`${panel.scrollHeight - panel.clientHeight} px out of sight`);
  if (box.height && panel.classList.contains('answered') && shown('.kit-pad').length)
    faults.push('keys of a solved round');
  return {
    scrollY: 0,
    scrollX: 0,
    smallButtons: 0,
    smallText: 0,
    minText: 0,
    clipped: 0,
    covered: 0,
    hintInSight: null,
    nextInSight: null,
    sample: faults.join(', '),
    pic: box.height ? Math.round(box.top - (guide?.bottom ?? 0)) : 0,
    picText: 0,
    flatPictures: 0,
    overlaps: 0,
    brokenAnswers: 0,
  };
}

const enter = async (page: Page, level: string) => {
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
};
const leave = async (page: Page) => {
  await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
};

for (const level of ['forest', 'tower', 'city'])
  for (const frame of FRAMES)
    test(`${level}: every state fits an iPad of ${frame.join('x')}`, async ({ page }) => {
      await startPlaying(page);
      await page.evaluate(
        (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
        ['field', 'forest', 'city', 'tower'],
      );
      const states = await walkPlainLevel(
        page,
        level,
        [frame],
        enter,
        leave,
        measureRoomInPage.toString(),
      );
      const seen = states.filter(({ pic }) => pic !== 0);
      expect(seen.length, 'states looked at').toBeGreaterThan(100);
      const at = ({ label, state }: (typeof states)[number]) => `${label} ${state}`;
      expect(seen.filter(({ sample }) => sample).map((s) => `${at(s)}: ${s.sample}`)).toEqual([]);
      expect(
        seen.filter(({ pic }) => pic < 150).map((s) => `${at(s)}: scene ${s.pic} px high`),
      ).toEqual([]);
    });
