// Windows no layout was made for. A 13-inch iPad that gives another app a third of its screen leaves
// the game one as wide as it is high, held "sideways" with Safari's bars; an 11-inch one leaves a
// smaller one, "upright" with the game installed; and an 8-inch Android tablet held sideways is only
// 853 or 962 px wide. The zoom buttons lay on the progress card in every level there, panels lay on
// the guide's words, and the market's clock, the workshop's areas, the cave's long sentences and the
// field's equations had to be scrolled.
import { type Page, test } from '@playwright/test';
import { pinDraws } from './english-run-in-level-panel';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { IPAD_MEASURE_SOURCE, type IpadRecord } from './level-panels-ipad-measure';
import {
  measurePanelInPage,
  type SweepRecord,
  sweepSkillLevelInPage,
} from './level-states-sweep-drive';
import { walkPlainLevel } from './level-states-sweep-plain';
import { openLevel, STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 2 });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

const WINDOWS: Array<[number, number]> = [
  // Two thirds of a 13-inch iPad with Safari's bars.
  [981, 950],
  // Two thirds of an 11-inch iPad, with the game installed (under the status bar) and in Safari,
  // and of an iPad mini.
  [782, 796],
  [795, 760],
  [748, 670],
  // An 8-inch tablet in Chrome, and with the game installed.
  [962, 601],
  [853, 533],
];
/** The questions with the highest pictures and the longest answers of each level. */
const HEAVY: Record<string, string[]> = {
  garden: ['add-sub-bar-model-wp', 'add-sub-column', 'pattern-add', 'expr-order'],
  cave: ['choose-all-correct', 'wp-times-compare', 'meas-perimeter-rect'],
  market: ['clock-read-5min', 'clock-read-minute', 'money-pick-notes', 'time-set-clock'],
  numberfort: ['num-place-value-10000', 'num-sequence-1000', 'num-order-100000'],
  workshop: [
    'meas-area-square',
    'meas-area-equal',
    'meas-area-count',
    'meas-perimeter-rect',
    'meas-len-ladder',
  ],
  valley: ['geo-midpoint', 'geo-circle-parts', 'geo-right-angle', 'geo-shape-classify'],
};
const LANGS = ['vi', 'en'];

/** What a child cannot see, read or press in one state of a question. */
const faultsOf = (r: SweepRecord): string =>
  [
    r.state.startsWith('present-error') && 'no question',
    r.scrollY > 1 && `scrolls ${r.scrollY}`,
    r.clipped && 'cut at the edge',
    r.covered && 'a button under something',
    r.overlaps && `${r.overlaps} overlaps`,
    r.hintInSight === false && 'hint button out of sight',
    r.nextInSight === false && 'way on out of sight',
  ]
    .filter(Boolean)
    .join(', ');

for (const lang of LANGS)
  for (const level of STEP_CARD_LEVELS)
    test(`${level}: the question fits small and shared windows (${lang})`, async ({ page }) => {
      await pinDraws(page);
      await openLevel(page, level, lang);
      const wrong: string[] = [];
      for (const [width, height] of WINDOWS) {
        await page.setViewportSize({ width, height });
        const { overlaps, sample } = await page.evaluate(measurePanelInPage, level);
        if (overlaps) wrong.push(`${width}x${height}: ${sample}`);
        const records = (await page.evaluate(sweepSkillLevelInPage, {
          level,
          tiers: [1, 2, 3],
          seeds: [1],
          measureSource: IPAD_MEASURE_SOURCE,
          skills: HEAVY[level],
        })) as unknown as IpadRecord[];
        expect(records.length).toBeGreaterThan(20);
        for (const r of records)
          if (faultsOf(r))
            wrong.push(`${width}x${height} ${r.label} ${r.state}: ${faultsOf(r)} ${r.sample}`);
      }
      expect(wrong.slice(0, 20), `${wrong.length} faults`).toEqual([]);
    });

async function enterAgain(page: Page, level: string): Promise<void> {
  expect(await page.evaluate((id) => window.__game?.enterLevel(id as never), level)).toBe(
    'entered',
  );
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
}

async function leave(page: Page): Promise<void> {
  await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
}

/** Every round of all six stages is played in these: the two squarest, the smallest, the lowest. */
const WALKED: Array<[number, number]> = [
  [981, 950],
  [782, 820],
  [748, 670],
  [853, 533],
];

for (const lang of LANGS)
  for (const level of ['field', 'forest', 'city', 'tower'])
    test(`${level}: every round fits small and shared windows (${lang})`, async ({ page }) => {
      await pinDraws(page);
      await openLevel(page, level, lang);
      await leave(page);
      const records = await walkPlainLevel(
        page,
        level,
        WALKED,
        enterAgain,
        leave,
        measurePanelInPage.toString(),
      );
      expect(records.length).toBeGreaterThan(100);
      const wrong = records
        .filter(faultsOf)
        .map((r) => `${r.frame} ${r.label} ${r.state}: ${faultsOf(r)} ${r.sample}`);
      expect(wrong.slice(0, 20), `${wrong.length} faults`).toEqual([]);
    });
