// iPads: the question panel of a maths level fits without scrolling in every state (asking each
// step, hints 1-3, wrong with the hints open, done), its parts and the cards around it stay clear
// of each other, no empty band makes it taller than it needs to be, and its picture stays large
// enough to read: a hint or a remark neither takes half of it away nor makes it grow. Answers to
// choose from fill their row, and things to count and number lines have the width they need. The
// questions are the heaviest of each level and the ones with a layout of their own; the last four
// frames are iPads with Safari's bars showing, where the least height is left.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { IPAD_MEASURE_SOURCE, type IpadRecord } from './level-panels-ipad-measure';
import { sweepSkillLevelInPage } from './level-states-sweep-drive';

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
  [1133, 637],
  [1024, 661],
  [768, 950],
];
const HEAVY: Record<string, string[]> = {
  garden: [
    'add-sub-bar-model-wp',
    'add-sub-number-line',
    'add-sub-column',
    'pattern-add',
    'expr-order',
  ],
  cave: ['choose-all-correct', 'wp-times-compare', 'meas-perimeter-rect'],
  market: [
    'clock-read-5min',
    'calendar-days-between',
    'money-change-back',
    'money-pick-notes',
    'tally-count',
    'time-set-clock',
    'time-unit-convert',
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
/**
 * The smallest letters a picture may have, in px on the screen. In the 400 px column of an iPad
 * without Safari's bars a thermometer gives most of its height to the hint and the remark.
 */
const leastLetters = (level: string, width: number, height: number): number => {
  if (level === 'market') return 10;
  return level === 'workshop' && width > height && height >= 830 ? 7 : 11;
};
/**
 * The least width of a picture that only reads at full width, in px: number lines and things to
 * count stand across an upright iPad, and things to count take three fifths of a low sideways one.
 */
const leastWidth = (skill: string, width: number, height: number): number => {
  const counts = skill === 'tally-count';
  if (width < height)
    return counts || skill === 'add-sub-number-line' || skill === 'num-sequence-1000'
      ? width * 0.8
      : 0;
  return counts && height < 830 ? width * 0.5 : 0;
};
/** Only in the 400 px column do a few short answers of these two levels keep their own width. */
const answersFillTheRow = (level: string, width: number, height: number): boolean =>
  width < height || height < 830 || (level !== 'market' && level !== 'workshop');
/** Up to 55 px stand between a picture and the hint button below it, margins and all. */
const WIDEST_GAP = 60;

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

interface Least {
  letters: number;
  width: number;
  reach: number;
}

const faultsOf = (r: IpadRecord, least: Least, asked: number): string[] =>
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
    r.picText > 0 && r.picText < least.letters && `letters of ${r.picText} px`,
    r.picWidth > 0 && r.picWidth < least.width && `a picture ${Math.round(r.picWidth)} px wide`,
    r.answersReach < least.reach && 'answers crowded at one end of their row',
    r.state !== 'done' && r.pic > asked + 1 && `the picture grows from ${asked} to ${r.pic} px`,
    r.pic < asked / 2 && `the picture shrinks from ${asked} to ${r.pic} px`,
    r.emptyBand > WIDEST_GAP && `an empty band of ${r.emptyBand} px`,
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
        const records = (await page.evaluate(sweepSkillLevelInPage, {
          level,
          tiers: [1, 2, 3],
          seeds: [1],
          measureSource: IPAD_MEASURE_SOURCE,
          skills,
        })) as IpadRecord[];
        expect(records.length).toBeGreaterThan(20);
        const letters = leastLetters(level, width, height);
        const reach = answersFillTheRow(level, width, height) ? 0.9 : 0;
        let asked = 0;
        for (const r of records) {
          if (r.state.startsWith('asking')) asked = r.pic;
          const skill = r.label.split(' ')[0] ?? '';
          const least = { letters, width: leastWidth(skill, width, height), reach };
          for (const fault of faultsOf(r, least, asked))
            wrong.push(`${width}x${height} ${r.label} ${r.state}: ${fault} ${r.sample}`);
        }
      }
      expect(wrong.slice(0, 30), `${wrong.length} faults`).toEqual([]);
    });
