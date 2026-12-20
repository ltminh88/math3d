// The three buttons a child taps to leave a practice box, pick a lesson,
// and answer the first lesson item keep a 44 px tall touch target on every
// frame, phone portrait through tablet landscape. Heights are read after
// the dialog's opening animation settles, so the pop scale cannot shrink
// the reading.
import { type Page, test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS * 3 });

const FRAMES = [
  { width: 412, height: 839 },
  { width: 360, height: 740 },
  { width: 844, height: 390 },
  { width: 740, height: 360 },
  { width: 834, height: 1194 },
  { width: 1194, height: 834 },
] as const;
const HOME = FRAMES[0];

interface Heights {
  leave: number | null;
  row: number | null;
  answer: number | null;
  answerClass: string;
}

async function measure(page: Page): Promise<Heights> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const content = document.getElementById('dialog-content');
    if (!content) throw new Error('dialog missing');
    const heightOf = (el: Element | null) =>
      el ? Math.round(el.getBoundingClientRect().height * 10) / 10 : null;
    // Answer buttons are every visible button in the item besides the
    // hint and leave buttons; the smallest one is the floor that matters.
    let answer: number | null = null;
    let answerClass = '';
    for (const button of content.querySelectorAll('button')) {
      if (button.classList.contains('daily-leave')) continue;
      if (button.classList.contains('daily-hint')) continue;
      if (button.id === 'hint') continue;
      const box = button.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      if (answer === null || box.height < answer) {
        answer = Math.round(box.height * 10) / 10;
        answerClass = button.className;
      }
    }
    return {
      leave: heightOf(content.querySelector('.daily-leave')),
      row: heightOf(content.querySelector('button.lesson-row')),
      answer,
      answerClass,
    };
  });
}

test('practice box buttons keep a 44 px floor on every frame', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  const press = async (selector: string) => {
    const target = page.locator(selector).first();
    if (testInfo.project.use.hasTouch) await target.tap();
    else await target.click();
  };

  await page.setViewportSize(HOME);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await press('#play');
  await expect(page.locator('body')).toHaveClass(/playing/);
  await page.evaluate(() => window.__game?.seedStageProgress('field', [1]));
  await page.evaluate(() => window.__game?.seedProgress({ bridgeComplete: true }));

  const failures: string[] = [];
  const lines: string[] = [];
  const check = async (label: string, pick: (h: Heights) => number | null) => {
    for (const frame of FRAMES) {
      await page.setViewportSize(frame);
      const h = await measure(page);
      const height = pick(h);
      const where = `${label} ${frame.width}x${frame.height}`;
      lines.push(`${where}: ${height} px${label === 'answer' ? ` (${h.answerClass})` : ''}`);
      if (height === null) failures.push(`${where}: button missing`);
      else if (height < 44) failures.push(`${where}: ${height} px, under the 44 px floor`);
    }
    await page.setViewportSize(HOME);
  };

  // Lesson picker rows.
  await press('#open-lesson');
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await waitDialogSettled(page);
  await check('lesson row', (h) => h.row);

  // First lesson item: its leave button and its smallest answer button.
  const row = page.locator('button.lesson-row[data-lesson="1"]');
  await row.scrollIntoViewIfNeeded();
  if (testInfo.project.use.hasTouch) await row.tap();
  else await row.click();
  await page.waitForFunction(() => '__lesson' in window);
  await waitDialogSettled(page);
  await check('leave', (h) => h.leave);
  await check('answer', (h) => h.answer);

  console.log(`practice box button heights:\n${lines.join('\n')}`);
  expect(failures, 'buttons under the 44 px floor').toEqual([]);
  expect(errors).toEqual([]);
});
