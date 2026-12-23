// Phones: the leave button, zoom group, guide, progress card and question panel of a maths level
// never lie on top of each other and never leave the screen when the level opens. The guide then
// shows its introduction, the longest text it has, and in English the leave button is half as long
// again.
import { type Page, test } from '@playwright/test';
import { startPlaying } from './island-run-play-helpers';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { measurePanelInPage } from './level-states-sweep-drive';
import { STEP_CARD_LEVELS } from './phone-sideways-panel-faults';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'mobile-pixel', 'the frames are set by the test itself');
});

const LEVELS = ['field', 'forest', 'city', 'tower', ...STEP_CARD_LEVELS];
/** The last two are a small and a wide phone held sideways with Safari's bars showing; large phones
 *  are over 900 px high when the game is opened from the home screen. */
const FRAMES = [
  { width: 360, height: 640 },
  { width: 375, height: 553 },
  { width: 390, height: 844 },
  { width: 412, height: 915 },
  { width: 440, height: 956 },
  { width: 740, height: 360 },
  { width: 844, height: 390 },
  { width: 667, height: 331 },
  { width: 812, height: 325 },
];

/** A small phone that shows two apps. That is too little for a panel, but the way out stays free. */
const TWO_APPS = { width: 320, height: 454 };

/** The cards an edge of the screen cuts off. */
const cutOffCards = (page: Page, level: string): Promise<string[]> =>
  page.evaluate(
    (l) =>
      ['.level-leave', '.level-zoom', `.${l}-guide`, `.${l}-progress`, `.${l}-panel`].filter(
        (name) => {
          const box = document.querySelector(name)?.getBoundingClientRect();
          if (!box || box.height === 0) return false;
          const { left, top, right, bottom } = box;
          return left < 0 || top < 0 || right > innerWidth || bottom > innerHeight;
        },
      ),
    level,
  );

/** Upright, the progress card belongs beside the leave button: lower down it hung in the middle of
 *  the screen, where the panel of a long question reaches it. */
const progressHangsLow = (page: Page, level: string): Promise<boolean> =>
  page.evaluate((l) => {
    const progress = document.querySelector(`.level-layer > .${l}-progress`);
    const leave = document.querySelector('.level-leave');
    if (!progress || !leave || innerWidth > innerHeight) return false;
    return progress.getBoundingClientRect().top >= leave.getBoundingClientRect().bottom;
  }, level);

const progressOnLeave = (page: Page, level: string): Promise<boolean> =>
  page.evaluate((l) => {
    const progress = document.querySelector(`.level-layer > .${l}-progress`);
    const leave = document.querySelector('.level-leave');
    if (!progress || !leave) return false;
    const card = progress.getBoundingClientRect();
    const button = leave.getBoundingClientRect();
    return card.left < button.right && card.top < button.bottom && card.bottom > button.top;
  }, level);

for (const lang of ['vi', 'en'])
  test(`no card of a level lies on another one or leaves the screen (${lang})`, async ({
    page,
  }) => {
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
        const where = `${level} ${frame.width}x${frame.height}`;
        if (overlaps) wrong.push(`${where}: ${sample}`);
        for (const name of await cutOffCards(page, level))
          wrong.push(`${where}: ${name} leaves the screen`);
        if (await progressHangsLow(page, level)) wrong.push(`${where}: progress card hangs low`);
      }
      await page.setViewportSize(TWO_APPS);
      if (await progressOnLeave(page, level)) wrong.push(`${level}: progress card on the way out`);
      await page.locator('.level-leave').click();
      await expect.poll(() => page.evaluate(() => window.__game?.levelRunning())).toBe(false);
    }
    expect(wrong).toEqual([]);
  });
