// The last question has its result and the child closes the box with its X instead of
// asking for the results: today still counts, the finish coins land, and one toast says so.
import { test } from '@playwright/test';
import { expect, SLOW_TEST_MS } from './legacy-live-save-fixtures';
import { answerDailyQuestion, wallet } from './play-part-of-a-run';
import { GRADE3_NAME, openAs } from './two-profiles-stand-in';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== 'tablet-portrait', "The children's iPads.");
});

test('answering every question then closing with the X counts today', async ({ page }) => {
  await openAs(page, GRADE3_NAME);
  await page.locator('#play').tap();
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() =>
    window.__game?.seedFactStats({ 'mul:3x4': { box: 1 }, 'mul:3x5': { box: 1 } }),
  );
  await page.locator('#open-daily').tap();
  const content = page.locator('#dialog-content');
  await expect(content).toContainText('Câu 1/2');
  await answerDailyQuestion(page);
  const next = content.locator('#next-question, .daily-next').filter({ visible: true });
  await next.tap();
  await expect(content).toContainText('Câu 2/2');

  // On the last question the leave button is there until the answer lands, then it
  // goes without moving the frame: same box, only invisible.
  const leave = content.locator('.daily-leave');
  await expect(leave).toBeVisible();
  await answerDailyQuestion(page);
  await expect(leave).toBeHidden();
  // Hiding it moves nothing: shown again in place, the dialog and the results
  // button keep their boxes to the pixel.
  const frame = () =>
    page.evaluate(() => {
      const box = (el: Element | null) => {
        const r = el?.getBoundingClientRect();
        return r ? { x: r.x, y: r.y, width: r.width, height: r.height } : null;
      };
      return {
        dialog: box(document.querySelector('#dialog')),
        next: box(
          document.querySelector('#next-question:not([hidden]), .daily-next:not([hidden])'),
        ),
      };
    });
  const hiddenFrame = await frame();
  await leave.evaluate((el) => ((el as HTMLElement).style.visibility = 'visible'));
  expect(await frame()).toEqual(hiddenFrame);
  await leave.evaluate((el) => ((el as HTMLElement).style.visibility = 'hidden'));
  await expect(content.locator('#next-question, .daily-next').filter({ visible: true })).toHaveText(
    'Xem kết quả',
  );

  await page.locator('#close-dialog').tap();
  await expect(page.locator('#dialog')).not.toHaveAttribute('open', '');
  await expect(page.locator('#toast')).toHaveText('Bài luyện tập hôm nay đã được tính: +10 xu.');
  await expect
    .poll(() => page.evaluate(() => window.__game?.snapshot()?.daily))
    .toMatchObject({ dailyStreak: 1 });
  // Two right answers at +5 and the +10 finish coins, counted once.
  await expect.poll(() => wallet(page)).toEqual({ xp: 0, coins: 20, eCoins: 0 });
  await expect(page.locator('#coins')).toHaveText('20');
});
