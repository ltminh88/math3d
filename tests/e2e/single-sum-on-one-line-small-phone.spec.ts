// The forest and the tower on the smallest phones held sideways: a single sum ("8 : 2 = ?") stays
// on one line and clear of the keys, in every round of all six stages and every state of a round.
// Where the whole screen is the game's, nothing has to be scrolled for either.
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

/** The second one is the first with Safari's bars showing. */
const FRAMES: Array<[number, number]> = [
  [667, 375],
  [667, 331],
  [640, 360],
];
const WHOLE_SCREEN = '667x375';

/** Serialized into the page, so it stands on its own. */
function measureSumInPage(level: string): SweepMeasure {
  const panel = document.querySelector(`.${level}-panel`) as HTMLElement;
  const faults: string[] = [];
  let sums = 0;
  for (const sum of panel.querySelectorAll('.equation')) {
    const words = document.createRange();
    words.selectNodeContents(sum);
    const drawn = [...words.getClientRects()].filter((r) => r.width > 1);
    if (!drawn.length) continue;
    sums += 1;
    const top = Math.min(...drawn.map((r) => r.top));
    const tallest = Math.max(...drawn.map((r) => r.height));
    if (drawn.some((r) => r.top > top + tallest * 0.7))
      faults.push(`"${sum.textContent}" on two lines`);
    const left = Math.min(...drawn.map((r) => r.left));
    const right = Math.max(...drawn.map((r) => r.right));
    const bottom = Math.max(...drawn.map((r) => r.bottom));
    for (const keys of panel.querySelectorAll('.kit-pad, .answers')) {
      const k = keys.getBoundingClientRect();
      if (k.height && k.left < right && k.right > left && k.top < bottom - 3 && k.bottom > top + 3)
        faults.push(`"${sum.textContent}" under the keys`);
    }
  }
  return {
    scrollY: panel.scrollHeight - panel.clientHeight,
    scrollX: 0,
    smallButtons: 0,
    smallText: 0,
    minText: 0,
    clipped: 0,
    covered: 0,
    hintInSight: null,
    nextInSight: null,
    sample: faults.join(', '),
    pic: sums,
    picText: 0,
    flatPictures: 0,
    overlaps: 0,
    brokenAnswers: 0,
    escapedPictureParts: 0,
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

for (const level of ['forest', 'tower'])
  test(`${level}: a single sum stays on one line, clear of the keys`, async ({ page }) => {
    await startPlaying(page);
    await page.evaluate(
      (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
      ['field', 'forest', 'city', 'tower'],
    );
    const states = await walkPlainLevel(
      page,
      level,
      FRAMES,
      enter,
      leave,
      measureSumInPage.toString(),
    );
    expect(states.filter(({ pic }) => pic > 0).length, 'sums looked at').toBeGreaterThan(100);
    const at = ({ frame, label, state }: (typeof states)[number]) => `${frame} ${label} ${state}`;
    expect(states.filter(({ sample }) => sample).map((s) => `${at(s)}: ${s.sample}`)).toEqual([]);
    expect(
      states
        .filter(({ frame, scrollY }) => frame === WHOLE_SCREEN && scrollY > 1)
        .map((s) => `${at(s)}: ${s.scrollY} px out of sight`),
    ).toEqual([]);
  });
