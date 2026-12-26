// An iPad may close the page at any moment: the Home button, a flat battery, a reload. What a child
// has answered by then is hers. It is written at the next start, once, and she is told; a stage
// played to its celebration counts as finished, whichever button she leaves it by.
import { type Page, test } from '@playwright/test';
import { answerRight, islandAnswer, nextRound } from './island-run-play-helpers';
import { expect, pickProfile, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import {
  answerDailyQuestion,
  answerGardenRound,
  enterGarden,
  finishGarden,
  nextGardenRound,
  SAVED_NOTE,
  stageStars,
  startedAgain,
  wallet,
} from './play-part-of-a-run';
import { GRADE1_NAME, GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', "The children's iPads; no size matters here.");
});

async function reload(page: Page, keepPicker = false): Promise<Page> {
  await page.reload();
  return startedAgain(page, keepPicker);
}

/** The page dies without a last word, as when the iPad runs out of memory. */
async function crash(page: Page): Promise<Page> {
  const context = page.context();
  const cdp = await context.newCDPSession(page);
  const gone = page.waitForEvent('crash');
  void cdp.send('Page.crash').catch(() => {});
  await gone;
  const next = await context.newPage();
  await next.goto('/');
  return startedAgain(next);
}

async function twoGardenRounds(page: Page): Promise<void> {
  await enterGarden(page);
  await answerGardenRound(page);
  await nextGardenRound(page);
  await answerGardenRound(page);
}

for (const [how, takeAway] of [
  ['a reload', reload],
  ['a crash', crash],
] as const)
  test(`a stage cut short by ${how} keeps its answers, once`, async ({ page }) => {
    await twoGardenRounds(page);
    let again = await takeAway(page);
    await expect(again.locator('#toast')).toHaveText(`${SAVED_NOTE}: +20 XP, +10 xu.`);
    await expect(again.locator('#coins')).toHaveText('10');
    expect(await wallet(again)).toEqual({ xp: 20, coins: 10, eCoins: 0 });
    expect(await stageStars(again, 'garden'), 'the stage is not finished').toBe(0);

    again = await reload(again);
    expect(await wallet(again), 'written once').toEqual({ xp: 20, coins: 10, eCoins: 0 });
    await expect(again.locator('#toast')).not.toContainText(SAVED_NOTE);
  });

test('a page the browser brings back starts anew, with the answers written', async ({ page }) => {
  await enterGarden(page);
  await answerGardenRound(page);
  // Playwright's browsers put no page away, so this one is only told that it was.
  await Promise.all([
    page.waitForEvent('load', { timeout: 120_000 }),
    page.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))),
  ]);
  await startedAgain(page);
  expect(await wallet(page)).toEqual({ xp: 10, coins: 5, eCoins: 0 });
});

test('a stage closed on its celebration card is finished', async ({ page }) => {
  await enterGarden(page);
  await finishGarden(page);
  await reload(page);
  await expect(page.locator('#toast')).toHaveText(`${SAVED_NOTE}: +110 XP, +40 xu.`);
  expect(await stageStars(page, 'garden')).toBe(3);
  expect(await wallet(page)).toEqual({ xp: 110, coins: 40, eCoins: 0 });
});

test('a finished stage stays finished when it is left by "Về thế giới"', async ({ page }) => {
  await enterGarden(page);
  await finishGarden(page);
  await page.locator('.level-leave').tap();
  await expect(page.locator('#toast')).toContainText('Hoàn thành màn chơi! +110 XP, +40 xu');
  expect(await stageStars(page, 'garden')).toBe(3);
  expect(await wallet(page)).toEqual({ xp: 110, coins: 40, eCoins: 0 });
});

test('the daily practice cut short keeps its coins', async ({ page }) => {
  await openAs(page, GRADE3_NAME);
  await page.locator('#play').tap();
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() =>
    window.__game?.seedFactStats({ 'mul:3x4': { box: 1 }, 'mul:3x5': { box: 1 } }),
  );
  await page.locator('#open-daily').tap();
  await expect(page.locator('#dialog-content')).toContainText('Câu 1/');
  await answerDailyQuestion(page);
  await reload(page);
  await expect(page.locator('#toast')).toHaveText(`${SAVED_NOTE}: +5 xu.`);
  expect(await wallet(page)).toEqual({ xp: 0, coins: 5, eCoins: 0 });
});

test('an English stage cut short is kept for the child who played it', async ({ page }) => {
  await openAs(page, GRADE1_NAME);
  await page.locator('.english-home-card[data-stage="1"]').tap();
  await expect.poll(() => islandAnswer(page)).not.toBeNull();
  await answerRight(page, true);
  await nextRound(page, true, 2);
  await answerRight(page, true);
  await expect(page.locator('.english-next')).toBeVisible();

  // The other child takes the iPad first: nothing of it is his, and nothing is said.
  await reload(page, true);
  await pickProfile(page, GRADE3_NAME);
  expect(await wallet(page)).toEqual({ xp: 0, coins: 0, eCoins: 0 });
  await expect(page.locator('#toast')).not.toContainText(SAVED_NOTE);

  await page.locator('#settings').tap();
  await page.locator('#switch-player').tap();
  await pickProfile(page, GRADE1_NAME);
  await expect(page.locator('#toast')).toHaveText(`${SAVED_NOTE}: +20 XP, +10 xu tiếng Anh.`);
  expect(await wallet(page)).toEqual({ xp: 20, coins: 0, eCoins: 10 });
});

test('a stage still played in one tab is not taken by another', async ({ page, context }) => {
  await twoGardenRounds(page);
  const second = await context.newPage();
  await second.goto('/');
  await startedAgain(second);
  expect(await wallet(second)).toEqual({ xp: 0, coins: 0, eCoins: 0 });
  await second.close();

  await page.bringToFront();
  await page.locator('.level-leave').tap();
  await expect.poll(() => wallet(page)).toEqual({ xp: 20, coins: 10, eCoins: 0 });
  await reload(page);
  expect(await wallet(page), 'written once').toEqual({ xp: 20, coins: 10, eCoins: 0 });
});
