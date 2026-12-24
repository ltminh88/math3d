// The Valley on wide, low screens: an iPad held sideways while the browser's bars take their share,
// a small iPad, a laptop. The question used to lie across the bottom there and left the stone
// board a low strip: its blocks came out small, and every hint made them smaller. The question
// stands beside the board now, so the board keeps its height and its place, and no question needs
// scrolling.
import { type Page, test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { IPAD_MEASURE_SOURCE, type IpadRecord } from './level-panels-ipad-measure';
import { sweepSkillLevelInPage } from './level-states-sweep-drive';
import { openLevel } from './phone-sideways-panel-faults';

test.describe.configure({ timeout: SLOW_TEST_MS });
// Where things stand is asked here, not how they get there: the camera is there at once.
test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-landscape', 'the frames are set by the test itself');
});

const FRAMES: Array<[number, number]> = [
  [1024, 661],
  [1133, 637],
  [1194, 760],
  [1280, 720],
];
/** Blocks A and B stand 5 units apart on a board of 11.6: the board then fills most of the room. */
const A_TO_B = 230;

const nextFrames = (page: Page, count: number) =>
  page.evaluate(
    (n) =>
      new Promise<void>((done) => {
        const next = (left: number): void => {
          if (left) requestAnimationFrame(() => next(left - 1));
          else done();
        };
        next(n);
      }),
    count,
  );

/** The middle of every block's letter on the screen, in the order A, B, C, D. */
const lettersOf = (page: Page) =>
  page.locator('.valley-chip--letter').evaluateAll((all) =>
    all
      .map((el) => ({ name: el.textContent?.trim() ?? '', box: el.getBoundingClientRect() }))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(({ box }) => [
        Math.round(box.left + box.width / 2),
        Math.round(box.top + box.height / 2),
      ]),
  );

test('the board stands large beside the question and keeps its place for a hint', async ({
  page,
}) => {
  await openLevel(page, 'valley', 'vi');
  for (const [width, height] of FRAMES) {
    const where = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await page.evaluate(() => window.__levelSweep?.present('geo-solid-identify', 1, 2));
    await expect(page.locator('.valley-chip--letter')).toHaveCount(4);
    await nextFrames(page, 4);
    const asked = await lettersOf(page);
    const [a, b] = asked;
    expect((b?.[0] ?? 0) - (a?.[0] ?? 0), `${where}: from A to B`).toBeGreaterThan(A_TO_B);
    const panelLeft = await page
      .locator('.valley-panel')
      .evaluate((el) => el.getBoundingClientRect().left);
    expect(Math.max(...asked.map(([x]) => x ?? 0)), `${where}: beside the panel`).toBeLessThan(
      panelLeft,
    );
    for (let hint = 1; hint <= 3; hint++) await page.locator('.valley-hint-button').click();
    await nextFrames(page, 4);
    expect(await lettersOf(page), `${where}: with three hints`).toEqual(asked);
  }
});

const faultsOf = (r: IpadRecord): string[] =>
  [
    r.state.startsWith('present-error') && 'no question',
    (r.scrollY > 1 || r.scrollX > 1) && `scrolls ${r.scrollY}/${r.scrollX}`,
    r.smallButtons && `${r.smallButtons} small buttons`,
    r.clipped && 'cut at the edge',
    r.covered && 'a button under something',
    r.overlaps && 'one part on another',
    r.brokenAnswers && 'an answer in two lines',
    r.hintInSight === false && 'hint button out of sight',
    r.nextInSight === false && 'way on out of sight',
  ].filter((fault) => typeof fault === 'string');

for (const lang of ['vi', 'en'])
  test(`no question of the Valley scrolls beside the board (${lang})`, async ({ page }) => {
    await openLevel(page, 'valley', lang);
    const wrong: string[] = [];
    for (const [width, height] of FRAMES) {
      await page.setViewportSize({ width, height });
      const records = (await page.evaluate(sweepSkillLevelInPage, {
        level: 'valley',
        tiers: [1, 2, 3],
        seeds: [1],
        measureSource: IPAD_MEASURE_SOURCE,
      })) as IpadRecord[];
      expect(records.length).toBeGreaterThan(100);
      for (const r of records)
        for (const fault of faultsOf(r))
          wrong.push(`${width}x${height} ${r.label} ${r.state}: ${fault} ${r.sample}`);
    }
    expect(wrong.slice(0, 30), `${wrong.length} faults`).toEqual([]);
  });
