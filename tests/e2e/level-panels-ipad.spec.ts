// iPads: the question panel of a maths level fits without scrolling in every state (asking each
// step, hints 1-3, wrong with the hints open, done), its parts and the cards around it stay clear
// of each other, and its picture stays large enough to read. The questions are the heaviest of
// each level and the ones with a layout of their own; the last two frames are iPads with Safari's
// bars showing, where the least height is left.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measureIpadPanelInPage } from './level-panels-ipad-measure';
import { type SweepRecord, sweepSkillLevelInPage } from './level-states-sweep-drive';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

const FRAMES: Array<[number, number]> = [
  [1194, 834],
  [1180, 820],
  [744, 1133],
  [1024, 694],
  [768, 950],
];
const HEAVY: Record<string, string[]> = {
  garden: ['add-sub-bar-model-wp', 'add-sub-number-line', 'pattern-add', 'expr-order'],
  cave: ['choose-all-correct', 'wp-times-compare', 'meas-perimeter-rect'],
  market: [
    'clock-read-5min',
    'calendar-days-between',
    'money-change-back',
    'money-pick-notes',
    'tally-count',
    'time-set-clock',
  ],
  numberfort: ['num-place-value-10000', 'num-sequence-1000', 'num-order-100000'],
  workshop: [
    'meas-area-square',
    'meas-perimeter-rect',
    'meas-temperature-compare',
    'meas-ml',
    'meas-area-count',
  ],
};
/** The smallest letters a picture of the level may have, in px on the screen. */
const LETTERS: Record<string, number> = { workshop: 7, market: 9 };

async function open(page: Page, lang: string, level: string): Promise<void> {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    ['field', 'forest', 'city', 'tower', 'valley', ...Object.keys(HEAVY)],
  );
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
}

const faultsOf = (r: SweepRecord, level: string): string[] =>
  [
    r.state.startsWith('present-error') && 'no question',
    (r.scrollY > 1 || r.scrollX > 1) && `scrolls ${r.scrollY}/${r.scrollX}`,
    r.smallButtons && `${r.smallButtons} small buttons`,
    r.clipped && 'cut at the edge',
    r.covered && 'a button under something',
    r.overlaps && 'one part on another',
    r.flatPictures && 'a picture squeezed flat',
    r.brokenAnswers && 'an answer in two lines',
    r.escapedPictureParts && 'a picture out of its frame',
    r.picText > 0 && r.picText < (LETTERS[level] ?? 11) && `letters of ${r.picText} px`,
    r.hintInSight === false && 'hint button out of sight',
    r.nextInSight === false && 'way on out of sight',
  ].filter((fault) => typeof fault === 'string');

for (const [level, skills] of Object.entries(HEAVY))
  for (const lang of ['vi', 'en'])
    test(`${level}: every question fits an iPad (${lang})`, async ({ page }) => {
      await open(page, lang, level);
      const wrong: string[] = [];
      for (const [width, height] of FRAMES) {
        await page.setViewportSize({ width, height });
        const records = await page.evaluate(sweepSkillLevelInPage, {
          level,
          tiers: [1, 2, 3],
          seeds: [1],
          measureSource: measureIpadPanelInPage.toString(),
          skills,
        });
        expect(records.length).toBeGreaterThan(20);
        for (const r of records)
          for (const fault of faultsOf(r, level))
            wrong.push(`${width}x${height} ${r.label} ${r.state}: ${fault} ${r.sample}`);
      }
      expect(wrong.slice(0, 30), `${wrong.length} faults`).toEqual([]);
    });
