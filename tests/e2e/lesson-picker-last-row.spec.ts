// The lesson picker on short phone frames: the last row in the opening view
// is shown whole (not clipped by the dialog's bottom edge), and scrolling to
// the end of the list shows the final lesson row whole and tappable. The
// taller comparison frames keep the dialog padding they already had.
import { test } from '@playwright/test';
import {
  expect,
  SLOW_TEST_MS,
  waitDialogSettled,
  waitForStoreBoot,
} from './legacy-live-save-fixtures';

test.use({ locale: 'vi-VN' });
test.describe.configure({ timeout: SLOW_TEST_MS });

const SHORT_FRAMES = [
  { width: 375, height: 667, wholeRows: 7 },
  { width: 740, height: 360, wholeRows: 2 },
] as const;
const COMPARISON_FRAMES = [
  { width: 412, height: 839, paddingBlock: '26px' },
  { width: 1280, height: 720, paddingBlock: '34px' },
] as const;

test('the lesson picker last row is whole on short frames', async ({ page }, testInfo) => {
  const press = async (selector: string) => {
    const target = page.locator(selector).first();
    if (testInfo.project.use.hasTouch) await target.tap();
    else await target.click();
  };

  await page.setViewportSize(SHORT_FRAMES[0]);
  await page.goto('/');
  await waitForStoreBoot(page, { timeout: 120_000 });
  await page.waitForFunction(() => '__game' in window);
  await press('#play');
  await expect(page.locator('body')).toHaveClass(/playing/);
  await press('#open-lesson');
  await expect(page.locator('#dialog')).toHaveAttribute('open', '');
  await expect(page.locator('#dialog-content')).toContainText('Chọn bài để luyện');
  await waitDialogSettled(page);

  const problems: string[] = [];
  for (const frame of SHORT_FRAMES) {
    await page.setViewportSize(frame);
    const measured = await page.evaluate(async () => {
      const content = document.getElementById('dialog-content') as HTMLElement;
      const dialog = document.getElementById('dialog') as HTMLElement;
      const topics = [...content.querySelectorAll<HTMLDetailsElement>('.lesson-topic')];
      topics.forEach((topic, index) => {
        topic.open = index === 0;
      });
      const settle = () =>
        new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      content.scrollTop = 0;
      await settle();
      const contentBox = content.getBoundingClientRect();
      const openingWholeRows = [...content.querySelectorAll<HTMLElement>('.lesson-row')]
        .filter((el) => el.offsetParent !== null)
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.top >= contentBox.top - 0.5 && r.bottom <= contentBox.bottom + 0.5).length;

      const lastTopic = topics.at(-1);
      if (!lastTopic) throw new Error('no lesson topic');
      lastTopic.open = true;
      await settle();
      content.scrollTop = content.scrollHeight;
      await settle();
      const rows = [...content.querySelectorAll<HTMLElement>('.lesson-row')];
      const lastRow = rows.at(-1);
      if (!lastRow) throw new Error('no lesson row');
      const rowBox = lastRow.getBoundingClientRect();
      const dialogBox = dialog.getBoundingClientRect();
      const hit = document.elementFromPoint(
        (rowBox.left + rowBox.right) / 2,
        (rowBox.top + rowBox.bottom) / 2,
      );
      return {
        openingWholeRows,
        rowBottom: rowBox.bottom,
        dialogBottom: dialogBox.bottom,
        rowHeight: rowBox.height,
        hitIsRow: hit === lastRow || lastRow.contains(hit),
      };
    });
    const at = `${frame.width}x${frame.height}`;
    if (measured.openingWholeRows < frame.wholeRows)
      problems.push(
        `${at}: only ${measured.openingWholeRows} whole lesson rows in the opening view, want ${frame.wholeRows}`,
      );
    if (measured.rowBottom > measured.dialogBottom + 0.5)
      problems.push(`${at}: final row bottom past the dialog after scrolling to the end`);
    if (measured.rowHeight < 44)
      problems.push(`${at}: final row height ${measured.rowHeight.toFixed(1)} under 44`);
    if (!measured.hitIsRow) problems.push(`${at}: final row centre is covered`);
  }
  expect(problems, 'last lesson row cut off or covered').toEqual([]);

  for (const frame of COMPARISON_FRAMES) {
    await page.setViewportSize(frame);
    const paddingBlock = await page.evaluate(() => {
      const dialog = document.getElementById('dialog') as HTMLElement;
      return getComputedStyle(dialog).paddingTop;
    });
    expect(paddingBlock, `${frame.width}x${frame.height}: dialog padding`).toBe(frame.paddingBlock);
  }
});
