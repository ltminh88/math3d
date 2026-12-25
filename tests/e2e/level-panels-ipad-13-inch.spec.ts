// A 13-inch iPad, upright and sideways, with and without Safari's bars: every heavy question
// of the six step-card levels and every round of the field fits without scrolling, the cards
// around a panel stay clear of it, and a picture neither grows nor loses half its height when
// a hint or a remark opens.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { IPAD_MEASURE_SOURCE, type IpadRecord } from './level-panels-ipad-measure';
import { sweepSkillLevelInPage } from './level-states-sweep-drive';
import { walkPlainLevel } from './level-states-sweep-plain';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', 'the frames are set by the test itself');
});

const GROUPS: Record<string, Array<[number, number]>> = {
  sideways: [
    [1366, 1024],
    [1366, 950],
    [1366, 910],
    [1376, 1032],
    [1376, 957],
  ],
  upright: [
    [1024, 1366],
    [1024, 1292],
    [1032, 1376],
    [1032, 1300],
  ],
};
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
  ],
  numberfort: ['num-place-value-10000', 'num-sequence-1000', 'num-order-100000'],
  workshop: [
    'meas-area-square',
    'meas-area-equal',
    'meas-perimeter-rect',
    'meas-temperature-compare',
    'meas-ml',
    'meas-area-count',
  ],
  valley: [
    'geo-midpoint',
    'geo-midpoint-length',
    'geo-circle-parts',
    'geo-radius-diameter',
    'geo-right-angle',
    'geo-count-right-angles',
    'geo-shape-classify',
    'geo-shape-count',
    'geo-solid-identify',
    'geo-solid-parts',
  ],
};
const LEVELS = [...Object.keys(HEAVY), 'field'];

async function open(page: Page, lang: string, level: string): Promise<void> {
  await page.addInitScript(
    (l) => localStorage.setItem('math3d.settings', JSON.stringify({ lang: l })),
    lang,
  );
  await startPlaying(page);
  await page.evaluate(
    (done) => window.__game?.seedProgress({ bridgeComplete: true, completedLevels: done }),
    LEVELS,
  );
  if (level !== 'field') {
    await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
    await expect(page.locator(`.${level}-panel`)).toBeVisible();
  }
}

const faultsOf = (r: IpadRecord, asked: number): string[] =>
  [
    r.state.startsWith('present-error') && 'no question',
    (r.scrollY > 1 || r.scrollX > 1) && `scrolls ${r.scrollY}/${r.scrollX}`,
    r.smallButtons && `${r.smallButtons} small buttons`,
    r.clipped && 'cut at the edge',
    r.covered && 'a button under something',
    r.overlaps && `${r.overlaps} overlaps`,
    r.flatPictures && 'a picture squeezed flat',
    r.brokenAnswers && 'an answer in two lines',
    r.escapedPictureParts && 'a picture out of its frame',
    r.picText > 0 && r.picText < 10 && `letters of ${r.picText} px`,
    r.state !== 'done' && asked > 0 && r.pic > asked + 1 && `picture grows ${asked} to ${r.pic}`,
    asked > 0 && r.pic > 0 && r.pic < asked / 2 && `picture shrinks ${asked} to ${r.pic}`,
    r.emptyBand > 60 && `an empty band of ${r.emptyBand} px`,
    r.hintInSight === false && 'hint button out of sight',
    r.nextInSight === false && 'way on out of sight',
  ].filter((fault) => typeof fault === 'string');

function check(records: IpadRecord[], frame: string, wrong: string[]): void {
  let asked = 0;
  for (const r of records) {
    if (r.state.startsWith('asking')) asked = r.pic;
    for (const fault of faultsOf(r, asked))
      wrong.push(`${frame} ${r.label} ${r.state}: ${fault} ${r.sample}`);
  }
}

for (const [level, skills] of Object.entries(HEAVY))
  for (const lang of ['vi', 'en'])
    for (const [group, frames] of Object.entries(GROUPS))
      test(`${level}: every question fits a 13-inch iPad ${group} (${lang})`, async ({ page }) => {
        await open(page, lang, level);
        const wrong: string[] = [];
        for (const [width, height] of frames) {
          await page.setViewportSize({ width, height });
          const records = (await page.evaluate(sweepSkillLevelInPage, {
            level,
            tiers: [1, 2, 3],
            seeds: [1],
            measureSource: IPAD_MEASURE_SOURCE,
            skills,
          })) as unknown as IpadRecord[];
          expect(records.length).toBeGreaterThan(20);
          check(records, `${level} ${lang} ${width}x${height}`, wrong);
        }
        expect(wrong.slice(0, 40), `${wrong.length} faults`).toEqual([]);
      });

const enter = async (page: Page, level: string) => {
  await page.evaluate((l) => window.__game?.enterLevel(l as never), level);
  await expect(page.locator(`.${level}-panel`)).toBeVisible();
};
const leave = async (page: Page) => {
  await page.locator('.level-leave').click();
  await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
};

for (const lang of ['vi', 'en'])
  for (const frames of Object.values(GROUPS))
    for (const [width, height] of frames)
      test(`field: every round fits a 13-inch iPad ${width}x${height} (${lang})`, async ({
        page,
      }) => {
        await open(page, lang, 'field');
        const records = (await walkPlainLevel(
          page,
          'field',
          [[width, height]],
          enter,
          leave,
          IPAD_MEASURE_SOURCE,
        )) as unknown as IpadRecord[];
        expect(records.length).toBeGreaterThan(50);
        const wrong: string[] = [];
        check(records, `field ${lang} ${width}x${height}`, wrong);
        expect(wrong.slice(0, 40), `${wrong.length} faults`).toEqual([]);
      });

test('market: a hint costs the calendar nothing, the notes start beside the question', async ({
  page,
}) => {
  await open(page, 'vi', 'market');
  const topAndHeight = (selector: string) =>
    page
      .locator(`.market-panel ${selector}`)
      .first()
      .evaluate((el) => {
        const { top, height } = el.getBoundingClientRect();
        return { top: Math.round(top), height: Math.round(height) };
      });
  const ask = (skill: string) =>
    page.evaluate((id) => window.__levelSweep?.present(id as never, 1, 2), skill);
  for (const [width, height] of Object.values(GROUPS).flat()) {
    await page.setViewportSize({ width, height });
    await ask('calendar-days-between');
    const asking = await topAndHeight('.market-scene svg');
    await page.locator('.market-hint-button').click();
    await expect(page.locator('.market-hint')).toBeVisible();
    const hinted = await topAndHeight('.market-scene svg');
    expect(hinted.height, `calendar at ${width}x${height}`).toBeGreaterThanOrEqual(
      asking.height - 1,
    );
    await ask('money-pick-notes');
    const notes = await topAndHeight('.market-scene');
    const card = await topAndHeight('.market-card');
    expect(Math.abs(notes.top - card.top), `notes at ${width}x${height}`).toBeLessThanOrEqual(4);
  }
});
