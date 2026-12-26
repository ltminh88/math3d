// Every question of the daily set is answered, and the iPad closes the game before the child asks
// for the results: at the next start the day counts, and its finish coins are there, once.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { answerDailyQuestion, SAVED_NOTE, startedAgain, wallet } from './play-part-of-a-run';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', "The children's iPads.");
});

test('a set answered to its end counts though the page went away', async ({ page }) => {
  await openAs(page, GRADE3_NAME);
  await page.locator('#play').tap();
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() =>
    window.__game?.seedFactStats({ 'mul:3x4': { box: 1 }, 'mul:3x5': { box: 1 } }),
  );
  await page.locator('#open-daily').tap();
  const content = page.locator('#dialog-content');
  const next = content.locator('#next-question, .daily-next').filter({ visible: true });
  await expect(content).toContainText('Câu 1/2');
  await answerDailyQuestion(page);
  await next.tap();
  await expect(content).toContainText('Câu 2/2');
  await answerDailyQuestion(page);
  await expect(next).toHaveText('Xem kết quả');

  const daily = () => page.evaluate(() => window.__game?.snapshot()?.daily);
  for (const start of ['the next start', 'the one after it']) {
    await page.reload();
    await startedAgain(page);
    if (start === 'the next start')
      await expect(page.locator('#toast')).toContainText(`${SAVED_NOTE}: +20 xu`);
    await expect.poll(daily, start).toMatchObject({ dailyStreak: 1 });
    // Two right answers at +5 and the +10 finish coins.
    await expect.poll(() => wallet(page), start).toEqual({ xp: 0, coins: 20, eCoins: 0 });
  }
});
